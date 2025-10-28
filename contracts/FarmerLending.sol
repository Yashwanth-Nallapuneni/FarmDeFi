// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract FarmerLending is ReentrancyGuard, Ownable {
    
    enum LoanStatus { 
        Requested, 
        Funded, 
        Active, 
        Repaid, 
        Defaulted,
        Cancelled 
    }

    enum CropType {
        Wheat,
        Rice,
        Corn,
        Cotton,
        Sugarcane,
        Vegetables,
        Fruits,
        Other
    }

    struct Loan {
        uint256 id;
        address farmer;
        uint256 amount;
        uint256 interestRate; // basis points (e.g., 500 = 5%)
        uint256 duration; // in days
        uint256 collateralAmount;
        CropType cropType;
        string purpose;
        uint256 requestedAt;
        uint256 fundedAt;
        uint256 totalRepaid;
        LoanStatus status;
        address[] lenders;
        mapping(address => uint256) lenderContributions;
        bool hasInsurance;
        uint256 insurancePremium;
    }

    struct LenderContribution {
        address lender;
        uint256 amount;
    }

    uint256 public loanCounter;
    uint256 public platformFee = 100; // 1% in basis points
    uint256 public totalLoansIssued;
    uint256 public totalRepaid;

    mapping(uint256 => Loan) public loans;
    mapping(address => uint256[]) public farmerLoans;
    mapping(address => uint256[]) public lenderLoans;
    mapping(address => uint256) public collateralBalances;

    event LoanRequested(
        uint256 indexed loanId, 
        address indexed farmer, 
        uint256 amount, 
        uint256 interestRate,
        CropType cropType
    );
    
    event LoanFunded(
        uint256 indexed loanId, 
        address indexed lender, 
        uint256 amount
    );
    
    event LoanRepayment(
        uint256 indexed loanId, 
        uint256 amount, 
        uint256 remainingBalance
    );
    
    event LoanCompleted(uint256 indexed loanId, address indexed farmer);
    event LoanDefaulted(uint256 indexed loanId, address indexed farmer);
    event CollateralDeposited(address indexed farmer, uint256 amount);
    event CollateralWithdrawn(address indexed farmer, uint256 amount);
    event InsurancePurchased(uint256 indexed loanId, uint256 premium);

    constructor() Ownable(msg.sender) {}

    function requestLoan(
        uint256 _amount,
        uint256 _interestRate,
        uint256 _duration,
        uint256 _collateralAmount,
        CropType _cropType,
        string memory _purpose,
        bool _wantsInsurance
    ) external payable nonReentrant returns (uint256) {
        require(_amount > 0, "Loan amount must be greater than 0");
        require(_duration > 0, "Duration must be greater than 0");
        require(_collateralAmount >= (_amount * 20) / 100, "Collateral must be at least 20% of loan");
        require(msg.value >= _collateralAmount, "Insufficient collateral sent");

        uint256 loanId = loanCounter++;
        Loan storage newLoan = loans[loanId];
        
        newLoan.id = loanId;
        newLoan.farmer = msg.sender;
        newLoan.amount = _amount;
        newLoan.interestRate = _interestRate;
        newLoan.duration = _duration;
        newLoan.collateralAmount = _collateralAmount;
        newLoan.cropType = _cropType;
        newLoan.purpose = _purpose;
        newLoan.requestedAt = block.timestamp;
        newLoan.status = LoanStatus.Requested;

        // Handle insurance
        if (_wantsInsurance) {
            uint256 premium = (_amount * 3) / 100; // 3% insurance premium
            require(msg.value >= _collateralAmount + premium, "Insufficient funds for insurance");
            newLoan.hasInsurance = true;
            newLoan.insurancePremium = premium;
            emit InsurancePurchased(loanId, premium);
        }

        collateralBalances[msg.sender] += _collateralAmount;
        farmerLoans[msg.sender].push(loanId);

        emit LoanRequested(loanId, msg.sender, _amount, _interestRate, _cropType);
        emit CollateralDeposited(msg.sender, _collateralAmount);

        return loanId;
    }

    function fundLoan(uint256 _loanId) external payable nonReentrant {
        Loan storage loan = loans[_loanId];
        require(loan.status == LoanStatus.Requested, "Loan is not available for funding");
        require(msg.sender != loan.farmer, "Farmer cannot fund their own loan");
        require(msg.value > 0, "Must send some ETH to fund");

        uint256 remainingAmount = loan.amount - getTotalFunded(_loanId);
        require(remainingAmount > 0, "Loan is already fully funded");
        
        uint256 contribution = msg.value;
        if (contribution > remainingAmount) {
            contribution = remainingAmount;
            // Return excess
            payable(msg.sender).transfer(msg.value - contribution);
        }

        // Add lender if not already present
        if (loan.lenderContributions[msg.sender] == 0) {
            loan.lenders.push(msg.sender);
            lenderLoans[msg.sender].push(_loanId);
        }
        
        loan.lenderContributions[msg.sender] += contribution;

        emit LoanFunded(_loanId, msg.sender, contribution);

        // If fully funded, activate the loan
        if (getTotalFunded(_loanId) >= loan.amount) {
            loan.status = LoanStatus.Active;
            loan.fundedAt = block.timestamp;
            totalLoansIssued += loan.amount;

            // Calculate platform fee
            uint256 fee = (loan.amount * platformFee) / 10000;
            uint256 amountToFarmer = loan.amount - fee;

            // Transfer funds to farmer
            payable(loan.farmer).transfer(amountToFarmer);
        }
    }

    function repayLoan(uint256 _loanId) external payable nonReentrant {
        Loan storage loan = loans[_loanId];
        require(msg.sender == loan.farmer, "Only farmer can repay");
        require(loan.status == LoanStatus.Active, "Loan is not active");
        require(msg.value > 0, "Must send repayment amount");

        uint256 totalOwed = calculateTotalOwed(_loanId);
        uint256 repaymentAmount = msg.value;

        if (repaymentAmount > totalOwed - loan.totalRepaid) {
            repaymentAmount = totalOwed - loan.totalRepaid;
            // Return excess
            payable(msg.sender).transfer(msg.value - repaymentAmount);
        }

        loan.totalRepaid += repaymentAmount;

        emit LoanRepayment(_loanId, repaymentAmount, totalOwed - loan.totalRepaid);

        // Distribute repayment to lenders proportionally
        for (uint256 i = 0; i < loan.lenders.length; i++) {
            address lender = loan.lenders[i];
            uint256 lenderShare = (repaymentAmount * loan.lenderContributions[lender]) / loan.amount;
            payable(lender).transfer(lenderShare);
        }

        // Check if loan is fully repaid
        if (loan.totalRepaid >= totalOwed) {
            loan.status = LoanStatus.Repaid;
            totalRepaid += loan.totalRepaid;
            
            // Return collateral
            uint256 collateralToReturn = loan.collateralAmount;
            collateralBalances[msg.sender] -= collateralToReturn;
            payable(msg.sender).transfer(collateralToReturn);
            
            emit CollateralWithdrawn(msg.sender, collateralToReturn);
            emit LoanCompleted(_loanId, msg.sender);
        }
    }

    function defaultLoan(uint256 _loanId) external nonReentrant {
        Loan storage loan = loans[_loanId];
        require(loan.status == LoanStatus.Active, "Loan is not active");
        require(
            block.timestamp > loan.fundedAt + (loan.duration * 1 days),
            "Loan period has not ended"
        );
        require(loan.totalRepaid < calculateTotalOwed(_loanId), "Loan is fully repaid");

        loan.status = LoanStatus.Defaulted;

        // Distribute collateral to lenders
        uint256 collateralToDistribute = loan.collateralAmount;
        collateralBalances[loan.farmer] -= collateralToDistribute;

        for (uint256 i = 0; i < loan.lenders.length; i++) {
            address lender = loan.lenders[i];
            uint256 lenderShare = (collateralToDistribute * loan.lenderContributions[lender]) / loan.amount;
            payable(lender).transfer(lenderShare);
        }

        emit LoanDefaulted(_loanId, loan.farmer);
    }

    function cancelLoan(uint256 _loanId) external nonReentrant {
        Loan storage loan = loans[_loanId];
        require(msg.sender == loan.farmer, "Only farmer can cancel");
        require(loan.status == LoanStatus.Requested, "Can only cancel requested loans");
        require(getTotalFunded(_loanId) == 0, "Cannot cancel funded loan");

        loan.status = LoanStatus.Cancelled;

        // Return collateral
        uint256 collateralToReturn = loan.collateralAmount;
        if (loan.hasInsurance) {
            collateralToReturn += loan.insurancePremium;
        }
        
        collateralBalances[msg.sender] -= loan.collateralAmount;
        payable(msg.sender).transfer(collateralToReturn);
        
        emit CollateralWithdrawn(msg.sender, collateralToReturn);
    }

    function calculateTotalOwed(uint256 _loanId) public view returns (uint256) {
        Loan storage loan = loans[_loanId];
        uint256 interest = (loan.amount * loan.interestRate * loan.duration) / (10000 * 365);
        return loan.amount + interest;
    }

    function getTotalFunded(uint256 _loanId) public view returns (uint256) {
        Loan storage loan = loans[_loanId];
        uint256 total = 0;
        for (uint256 i = 0; i < loan.lenders.length; i++) {
            total += loan.lenderContributions[loan.lenders[i]];
        }
        return total;
    }

    function getLoanLenders(uint256 _loanId) external view returns (LenderContribution[] memory) {
        Loan storage loan = loans[_loanId];
        LenderContribution[] memory contributions = new LenderContribution[](loan.lenders.length);
        
        for (uint256 i = 0; i < loan.lenders.length; i++) {
            contributions[i] = LenderContribution({
                lender: loan.lenders[i],
                amount: loan.lenderContributions[loan.lenders[i]]
            });
        }
        
        return contributions;
    }

    function getLoanDetails(uint256 _loanId) external view returns (
        uint256 id,
        address farmer,
        uint256 amount,
        uint256 interestRate,
        uint256 duration,
        uint256 collateralAmount,
        CropType cropType,
        string memory purpose,
        uint256 requestedAt,
        uint256 fundedAt,
        uint256 totalRepaid,
        LoanStatus status,
        bool hasInsurance,
        uint256 totalFunded
    ) {
        Loan storage loan = loans[_loanId];
        return (
            loan.id,
            loan.farmer,
            loan.amount,
            loan.interestRate,
            loan.duration,
            loan.collateralAmount,
            loan.cropType,
            loan.purpose,
            loan.requestedAt,
            loan.fundedAt,
            loan.totalRepaid,
            loan.status,
            loan.hasInsurance,
            getTotalFunded(_loanId)
        );
    }

    function getFarmerLoans(address _farmer) external view returns (uint256[] memory) {
        return farmerLoans[_farmer];
    }

    function getLenderLoans(address _lender) external view returns (uint256[] memory) {
        return lenderLoans[_lender];
    }

    function getAllLoans() external view returns (uint256[] memory) {
        uint256[] memory allLoanIds = new uint256[](loanCounter);
        for (uint256 i = 0; i < loanCounter; i++) {
            allLoanIds[i] = i;
        }
        return allLoanIds;
    }

    function setPlatformFee(uint256 _fee) external onlyOwner {
        require(_fee <= 500, "Fee cannot exceed 5%");
        platformFee = _fee;
    }

    function withdrawPlatformFees() external onlyOwner {
        uint256 balance = address(this).balance;
        // Calculate approximate fees (this is simplified)
        uint256 lockedCollateral = 0;
        for (uint256 i = 0; i < loanCounter; i++) {
            if (loans[i].status == LoanStatus.Active || loans[i].status == LoanStatus.Requested) {
                lockedCollateral += loans[i].collateralAmount;
            }
        }
        uint256 withdrawable = balance - lockedCollateral;
        if (withdrawable > 0) {
            payable(owner()).transfer(withdrawable);
        }
    }

    receive() external payable {}
}

