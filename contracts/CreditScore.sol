// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract CreditScore is Ownable {
    
    struct FarmerProfile {
        address farmerAddress;
        uint256 totalLoans;
        uint256 successfulLoans;
        uint256 defaultedLoans;
        uint256 totalBorrowed;
        uint256 totalRepaid;
        uint256 creditScore; // 0-1000
        uint256 lastUpdated;
        bool isVerified;
        string farmLocation;
        uint256 farmSize; // in acres
    }

    mapping(address => FarmerProfile) public farmerProfiles;
    mapping(address => bool) public authorizedContracts;
    
    uint256 public constant MAX_CREDIT_SCORE = 1000;
    uint256 public constant INITIAL_CREDIT_SCORE = 500;

    event ProfileCreated(address indexed farmer, uint256 creditScore);
    event CreditScoreUpdated(address indexed farmer, uint256 newScore);
    event LoanRecorded(address indexed farmer, bool successful);
    event FarmerVerified(address indexed farmer);

    constructor() Ownable(msg.sender) {}

    modifier onlyAuthorized() {
        require(
            authorizedContracts[msg.sender] || msg.sender == owner(),
            "Not authorized"
        );
        _;
    }

    function createProfile(
        string memory _farmLocation,
        uint256 _farmSize
    ) external {
        require(farmerProfiles[msg.sender].farmerAddress == address(0), "Profile already exists");
        
        FarmerProfile storage profile = farmerProfiles[msg.sender];
        profile.farmerAddress = msg.sender;
        profile.creditScore = INITIAL_CREDIT_SCORE;
        profile.farmLocation = _farmLocation;
        profile.farmSize = _farmSize;
        profile.lastUpdated = block.timestamp;
        profile.isVerified = false;

        emit ProfileCreated(msg.sender, INITIAL_CREDIT_SCORE);
    }

    function recordLoan(
        address _farmer,
        uint256 _amount,
        bool _successful
    ) external onlyAuthorized {
        FarmerProfile storage profile = farmerProfiles[_farmer];
        
        // Create profile if doesn't exist
        if (profile.farmerAddress == address(0)) {
            profile.farmerAddress = _farmer;
            profile.creditScore = INITIAL_CREDIT_SCORE;
            profile.lastUpdated = block.timestamp;
        }

        profile.totalLoans++;
        profile.totalBorrowed += _amount;

        if (_successful) {
            profile.successfulLoans++;
            profile.totalRepaid += _amount;
        } else {
            profile.defaultedLoans++;
        }

        // Recalculate credit score
        _updateCreditScore(_farmer);

        emit LoanRecorded(_farmer, _successful);
    }

    function _updateCreditScore(address _farmer) internal {
        FarmerProfile storage profile = farmerProfiles[_farmer];
        
        if (profile.totalLoans == 0) {
            profile.creditScore = INITIAL_CREDIT_SCORE;
            return;
        }

        uint256 score = INITIAL_CREDIT_SCORE;

        // Success rate (0-400 points)
        uint256 successRate = (profile.successfulLoans * 10000) / profile.totalLoans;
        score += (successRate * 400) / 10000;

        // Repayment ratio (0-300 points)
        if (profile.totalBorrowed > 0) {
            uint256 repaymentRatio = (profile.totalRepaid * 10000) / profile.totalBorrowed;
            score += (repaymentRatio * 300) / 10000;
        }

        // Loan history (0-200 points)
        uint256 historyScore = profile.totalLoans > 10 ? 200 : (profile.totalLoans * 20);
        score += historyScore;

        // Verification bonus (0-100 points)
        if (profile.isVerified) {
            score += 100;
        }

        // Penalty for defaults
        if (profile.defaultedLoans > 0) {
            uint256 penalty = profile.defaultedLoans * 50;
            score = score > penalty ? score - penalty : 0;
        }

        // Cap at MAX_CREDIT_SCORE
        profile.creditScore = score > MAX_CREDIT_SCORE ? MAX_CREDIT_SCORE : score;
        profile.lastUpdated = block.timestamp;

        emit CreditScoreUpdated(_farmer, profile.creditScore);
    }

    function verifyFarmer(address _farmer) external onlyOwner {
        FarmerProfile storage profile = farmerProfiles[_farmer];
        require(profile.farmerAddress != address(0), "Profile does not exist");
        
        profile.isVerified = true;
        _updateCreditScore(_farmer);
        
        emit FarmerVerified(_farmer);
    }

    function getCreditScore(address _farmer) external view returns (uint256) {
        return farmerProfiles[_farmer].creditScore;
    }

    function getProfile(address _farmer) external view returns (
        uint256 totalLoans,
        uint256 successfulLoans,
        uint256 defaultedLoans,
        uint256 totalBorrowed,
        uint256 totalRepaid,
        uint256 creditScore,
        bool isVerified,
        string memory farmLocation,
        uint256 farmSize
    ) {
        FarmerProfile memory profile = farmerProfiles[_farmer];
        return (
            profile.totalLoans,
            profile.successfulLoans,
            profile.defaultedLoans,
            profile.totalBorrowed,
            profile.totalRepaid,
            profile.creditScore,
            profile.isVerified,
            profile.farmLocation,
            profile.farmSize
        );
    }

    function authorizeContract(address _contract) external onlyOwner {
        authorizedContracts[_contract] = true;
    }

    function revokeContract(address _contract) external onlyOwner {
        authorizedContracts[_contract] = false;
    }

    function getRecommendedInterestRate(address _farmer) external view returns (uint256) {
        uint256 creditScore = farmerProfiles[_farmer].creditScore;
        
        // Base rate: 12% (1200 basis points)
        // Score adjustment: -7% to +8%
        // Range: 5% to 20%
        
        uint256 baseRate = 1200;
        
        if (creditScore >= 750) {
            return 500; // 5% for excellent credit
        } else if (creditScore >= 650) {
            return 800; // 8% for good credit
        } else if (creditScore >= 550) {
            return 1200; // 12% for average credit
        } else if (creditScore >= 400) {
            return 1500; // 15% for below average
        } else {
            return 2000; // 20% for poor credit
        }
    }
}

