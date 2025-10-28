import { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { TrendingUp, AlertCircle, DollarSign, Calendar, Target, Shield, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const AvailableLoans = () => {
  const { account, farmerLendingContract, formatEther, parseEther, updateBalance } = useWeb3();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fundingLoan, setFundingLoan] = useState(null);
  const [fundAmount, setFundAmount] = useState('');

  const cropTypes = ['Wheat', 'Rice', 'Corn', 'Cotton', 'Sugarcane', 'Vegetables', 'Fruits', 'Other'];

  useEffect(() => {
    if (farmerLendingContract) {
      loadAvailableLoans();
    }
  }, [farmerLendingContract]);

  const loadAvailableLoans = async () => {
    setLoading(true);
    try {
      const allLoanIds = await farmerLendingContract.getAllLoans();
      const availableLoans = [];

      for (let loanId of allLoanIds) {
        const loan = await farmerLendingContract.getLoanDetails(loanId);
        
        // Only show loans in "Requested" status (0)
        if (loan.status === 0n) {
          const totalFunded = formatEther(loan.totalFunded);
          const loanAmount = formatEther(loan.amount);
          
          availableLoans.push({
            id: Number(loan.id),
            farmer: loan.farmer,
            amount: loanAmount,
            interestRate: Number(loan.interestRate) / 100,
            duration: Number(loan.duration),
            collateral: formatEther(loan.collateralAmount),
            cropType: cropTypes[Number(loan.cropType)],
            purpose: loan.purpose,
            requestedAt: new Date(Number(loan.requestedAt) * 1000),
            hasInsurance: loan.hasInsurance,
            totalFunded: totalFunded,
            fundingProgress: (parseFloat(totalFunded) / parseFloat(loanAmount)) * 100,
            remainingAmount: (parseFloat(loanAmount) - parseFloat(totalFunded)).toFixed(4),
          });
        }
      }

      setLoans(availableLoans.reverse()); // Show newest first
    } catch (error) {
      console.error('Error loading loans:', error);
      toast.error('Failed to load available loans');
    }
    setLoading(false);
  };

  const handleFund = async (loanId, maxAmount) => {
    if (!fundAmount || parseFloat(fundAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (parseFloat(fundAmount) > parseFloat(maxAmount)) {
      toast.error(`Amount exceeds remaining loan amount of ${maxAmount} ETH`);
      return;
    }

    const toastId = toast.loading('Processing funding...');
    try {
      const tx = await farmerLendingContract.fundLoan(loanId, {
        value: parseEther(fundAmount)
      });
      await tx.wait();

      toast.success('Loan funded successfully! 🎉', { id: toastId });
      setFundingLoan(null);
      setFundAmount('');
      loadAvailableLoans();
      updateBalance();
    } catch (error) {
      console.error('Error funding loan:', error);
      toast.error(error.reason || 'Failed to fund loan', { id: toastId });
    }
  };

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Connect Your Wallet</h2>
        <p className="text-gray-600">Please connect your wallet to fund loans</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="card animate-shimmer h-64"></div>
        ))}
      </div>
    );
  }

  if (loans.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <TrendingUp className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">No Loans Available</h2>
        <p className="text-gray-600">Check back later for new loan requests</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Available Loans</h2>
        <p className="text-gray-600">Fund farmers and earn competitive returns</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loans.map((loan) => (
          <div key={loan.id} className="card hover:shadow-2xl transition-all duration-300">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="badge badge-info">Loan #{loan.id}</span>
                  {loan.hasInsurance && (
                    <span className="badge bg-purple-100 text-purple-800 flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      Insured
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600">
                  {loan.farmer.slice(0, 6)}...{loan.farmer.slice(-4)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-green-600">{loan.amount} ETH</p>
                <p className="text-sm text-gray-600">{loan.interestRate}% APR</p>
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-xs text-gray-600">Duration</p>
                  <p className="font-semibold text-gray-800">{loan.duration} days</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-xs text-gray-600">Crop Type</p>
                  <p className="font-semibold text-gray-800">{loan.cropType}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-xs text-gray-600">Collateral</p>
                  <p className="font-semibold text-gray-800">{loan.collateral} ETH</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-xs text-gray-600">Remaining</p>
                  <p className="font-semibold text-orange-600">{loan.remainingAmount} ETH</p>
                </div>
              </div>
            </div>

            {/* Purpose */}
            <div className="mb-4">
              <p className="text-sm font-semibold text-gray-700 mb-1">Purpose:</p>
              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                {loan.purpose}
              </p>
            </div>

            {/* Funding Progress */}
            {loan.fundingProgress > 0 && (
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Funded</span>
                  <span className="font-semibold text-green-600">
                    {loan.fundingProgress.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${loan.fundingProgress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Fund Button */}
            {account.toLowerCase() !== loan.farmer.toLowerCase() ? (
              fundingLoan === loan.id ? (
                <div className="space-y-3">
                  <input
                    type="number"
                    value={fundAmount}
                    onChange={(e) => setFundAmount(e.target.value)}
                    placeholder={`Max: ${loan.remainingAmount} ETH`}
                    step="0.0001"
                    min="0"
                    max={loan.remainingAmount}
                    className="input-field"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleFund(loan.id, loan.remainingAmount)}
                      className="btn-primary flex-1"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => {
                        setFundingLoan(null);
                        setFundAmount('');
                      }}
                      className="btn-secondary flex-1"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setFundingLoan(loan.id)}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  <TrendingUp className="w-5 h-5" />
                  Fund This Loan
                </button>
              )
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
                <p className="text-sm text-yellow-800 font-medium">This is your loan request</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AvailableLoans;

