import { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { Sprout, AlertCircle, DollarSign, Calendar, TrendingUp, XCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const MyLoans = () => {
  const { account, farmerLendingContract, formatEther, parseEther, updateBalance } = useWeb3();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [repayingLoan, setRepayingLoan] = useState(null);
  const [repayAmount, setRepayAmount] = useState('');

  const cropTypes = ['Wheat', 'Rice', 'Corn', 'Cotton', 'Sugarcane', 'Vegetables', 'Fruits', 'Other'];
  const statusLabels = ['Requested', 'Funded', 'Active', 'Repaid', 'Defaulted', 'Cancelled'];
  const statusColors = ['badge-warning', 'badge-info', 'badge-success', 'badge-success', 'badge-danger', 'badge-danger'];

  useEffect(() => {
    if (farmerLendingContract && account) {
      loadMyLoans();
    }
  }, [farmerLendingContract, account]);

  const loadMyLoans = async () => {
    setLoading(true);
    try {
      const farmerLoanIds = await farmerLendingContract.getFarmerLoans(account);
      const myLoans = [];

      for (let loanId of farmerLoanIds) {
        const loan = await farmerLendingContract.getLoanDetails(loanId);
        const totalOwed = await farmerLendingContract.calculateTotalOwed(loanId);
        
        myLoans.push({
          id: Number(loan.id),
          amount: formatEther(loan.amount),
          interestRate: Number(loan.interestRate) / 100,
          duration: Number(loan.duration),
          collateral: formatEther(loan.collateralAmount),
          cropType: cropTypes[Number(loan.cropType)],
          purpose: loan.purpose,
          requestedAt: new Date(Number(loan.requestedAt) * 1000),
          fundedAt: loan.fundedAt > 0n ? new Date(Number(loan.fundedAt) * 1000) : null,
          totalRepaid: formatEther(loan.totalRepaid),
          totalOwed: formatEther(totalOwed),
          status: Number(loan.status),
          hasInsurance: loan.hasInsurance,
          totalFunded: formatEther(loan.totalFunded),
          remainingDebt: formatEther(totalOwed - loan.totalRepaid),
          repaymentProgress: loan.totalRepaid > 0n ? (Number(loan.totalRepaid) / Number(totalOwed)) * 100 : 0,
        });
      }

      setLoans(myLoans.reverse());
    } catch (error) {
      console.error('Error loading loans:', error);
      toast.error('Failed to load your loans');
    }
    setLoading(false);
  };

  const handleRepay = async (loanId, maxAmount) => {
    if (!repayAmount || parseFloat(repayAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    const toastId = toast.loading('Processing repayment...');
    try {
      const tx = await farmerLendingContract.repayLoan(loanId, {
        value: parseEther(repayAmount)
      });
      await tx.wait();

      toast.success('Repayment successful! 🎉', { id: toastId });
      setRepayingLoan(null);
      setRepayAmount('');
      loadMyLoans();
      updateBalance();
    } catch (error) {
      console.error('Error repaying loan:', error);
      toast.error(error.reason || 'Failed to repay loan', { id: toastId });
    }
  };

  const handleCancel = async (loanId) => {
    const toastId = toast.loading('Cancelling loan...');
    try {
      const tx = await farmerLendingContract.cancelLoan(loanId);
      await tx.wait();

      toast.success('Loan cancelled successfully', { id: toastId });
      loadMyLoans();
      updateBalance();
    } catch (error) {
      console.error('Error cancelling loan:', error);
      toast.error(error.reason || 'Failed to cancel loan', { id: toastId });
    }
  };

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Connect Your Wallet</h2>
        <p className="text-gray-600">Please connect your wallet to view your loans</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2].map((i) => (
          <div key={i} className="card animate-shimmer h-64"></div>
        ))}
      </div>
    );
  }

  if (loans.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Sprout className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">No Loans Yet</h2>
        <p className="text-gray-600 mb-6">You haven't requested any loans</p>
        <button className="btn-primary">Request Your First Loan</button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">My Loans</h2>
        <p className="text-gray-600">Manage your loan requests and repayments</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loans.map((loan) => (
          <div key={loan.id} className="card">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="badge badge-info">Loan #{loan.id}</span>
                  <span className={`badge ${statusColors[loan.status]}`}>
                    {statusLabels[loan.status]}
                  </span>
                </div>
                <p className="text-xs text-gray-600">
                  Requested: {loan.requestedAt.toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600">{loan.amount} ETH</p>
                <p className="text-sm text-gray-600">{loan.interestRate}% APR</p>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-xs text-gray-600">Crop Type</p>
                <p className="font-semibold text-gray-800">{loan.cropType}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Duration</p>
                <p className="font-semibold text-gray-800">{loan.duration} days</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Collateral</p>
                <p className="font-semibold text-gray-800">{loan.collateral} ETH</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Funded</p>
                <p className="font-semibold text-green-600">{loan.totalFunded} ETH</p>
              </div>
            </div>

            {/* Purpose */}
            <div className="mb-4">
              <p className="text-xs text-gray-600 mb-1">Purpose:</p>
              <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                {loan.purpose}
              </p>
            </div>

            {/* Active Loan - Show Repayment Info */}
            {loan.status === 2 && (
              <div className="space-y-3">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-gray-600">Total Owed</p>
                      <p className="text-xl font-bold text-orange-600">{loan.totalOwed} ETH</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Remaining</p>
                      <p className="text-xl font-bold text-red-600">{loan.remainingDebt} ETH</p>
                    </div>
                  </div>
                  
                  {loan.repaymentProgress > 0 && (
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-600">Repayment Progress</span>
                        <span className="font-semibold text-green-600">
                          {loan.repaymentProgress.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full"
                          style={{ width: `${loan.repaymentProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>

                {repayingLoan === loan.id ? (
                  <div className="space-y-2">
                    <input
                      type="number"
                      value={repayAmount}
                      onChange={(e) => setRepayAmount(e.target.value)}
                      placeholder={`Max: ${loan.remainingDebt} ETH`}
                      step="0.0001"
                      min="0"
                      max={loan.remainingDebt}
                      className="input-field"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRepay(loan.id, loan.remainingDebt)}
                        className="btn-primary flex-1 flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Confirm
                      </button>
                      <button
                        onClick={() => {
                          setRepayingLoan(null);
                          setRepayAmount('');
                        }}
                        className="btn-secondary flex-1"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setRepayingLoan(loan.id);
                      setRepayAmount(loan.remainingDebt);
                    }}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    <DollarSign className="w-5 h-5" />
                    Make Repayment
                  </button>
                )}
              </div>
            )}

            {/* Requested Loan - Show Cancel Option */}
            {loan.status === 0 && parseFloat(loan.totalFunded) === 0 && (
              <div className="space-y-2">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-sm text-yellow-800">
                    ⏳ Waiting for lenders to fund this loan
                  </p>
                </div>
                <button
                  onClick={() => handleCancel(loan.id)}
                  className="btn-secondary w-full flex items-center justify-center gap-2 text-red-600 border-red-600 hover:bg-red-50"
                >
                  <XCircle className="w-5 h-5" />
                  Cancel Loan Request
                </button>
              </div>
            )}

            {/* Repaid Loan */}
            {loan.status === 3 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                <p className="text-sm text-green-800 font-medium flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Loan fully repaid! Collateral returned.
                </p>
              </div>
            )}

            {/* Defaulted Loan */}
            {loan.status === 4 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
                <p className="text-sm text-red-800 font-medium">
                  ⚠️ Loan defaulted. Collateral forfeited.
                </p>
              </div>
            )}

            {/* Cancelled Loan */}
            {loan.status === 5 && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-center">
                <p className="text-sm text-gray-600 font-medium">
                  Loan request cancelled
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyLoans;

