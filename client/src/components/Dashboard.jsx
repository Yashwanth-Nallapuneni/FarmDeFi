import { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { TrendingUp, Users, DollarSign, Award, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { account, farmerLendingContract, creditScoreContract, formatEther } = useWeb3();
  const [stats, setStats] = useState({
    totalLoans: 0,
    totalLoansIssued: '0',
    totalRepaid: '0',
    myLoans: 0,
    myActiveLoans: 0,
  });
  const [creditScore, setCreditScore] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (farmerLendingContract && creditScoreContract && account) {
      loadDashboardData();
    }
  }, [farmerLendingContract, creditScoreContract, account]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Get platform statistics
      const loanCounter = await farmerLendingContract.loanCounter();
      const totalIssued = await farmerLendingContract.totalLoansIssued();
      const totalRepaid = await farmerLendingContract.totalRepaid();

      // Get user's loans
      const farmerLoans = await farmerLendingContract.getFarmerLoans(account);
      
      // Count active loans
      let activeCount = 0;
      for (let i = 0; i < farmerLoans.length; i++) {
        const loanId = farmerLoans[i];
        const loan = await farmerLendingContract.getLoanDetails(loanId);
        if (loan.status === 2n) { // Active status
          activeCount++;
        }
      }

      // Get credit score
      try {
        const score = await creditScoreContract.getCreditScore(account);
        setCreditScore(Number(score));
      } catch (error) {
        setCreditScore(500); // Default score
      }

      setStats({
        totalLoans: Number(loanCounter),
        totalLoansIssued: formatEther(totalIssued),
        totalRepaid: formatEther(totalRepaid),
        myLoans: farmerLoans.length,
        myActiveLoans: activeCount,
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
      toast.error('Failed to load dashboard data');
    }
    setLoading(false);
  };

  const getCreditScoreColor = (score) => {
    if (score >= 750) return 'text-green-600';
    if (score >= 650) return 'text-blue-600';
    if (score >= 550) return 'text-yellow-600';
    if (score >= 400) return 'text-orange-600';
    return 'text-red-600';
  };

  const getCreditScoreLabel = (score) => {
    if (score >= 750) return 'Excellent';
    if (score >= 650) return 'Good';
    if (score >= 550) return 'Average';
    if (score >= 400) return 'Below Average';
    return 'Poor';
  };

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Connect Your Wallet</h2>
        <p className="text-gray-600">Please connect your wallet to view the dashboard</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="card animate-shimmer h-32"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 text-white shadow-xl">
        <h2 className="text-3xl font-bold mb-2">Welcome to FarmDeFi! 🌾</h2>
        <p className="text-green-100 text-lg">
          Empowering farmers through transparent, decentralized lending
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Loans */}
        <div className="stat-card group hover:scale-105 transition-transform duration-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-1">Total Loans</p>
              <p className="text-3xl font-bold text-gray-800">{stats.totalLoans}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg group-hover:bg-green-200 transition-colors">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        {/* Total Issued */}
        <div className="stat-card group hover:scale-105 transition-transform duration-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-1">Total Issued</p>
              <p className="text-2xl font-bold text-gray-800">
                {parseFloat(stats.totalLoansIssued).toFixed(2)} ETH
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg group-hover:bg-blue-200 transition-colors">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Total Repaid */}
        <div className="stat-card group hover:scale-105 transition-transform duration-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-1">Total Repaid</p>
              <p className="text-2xl font-bold text-gray-800">
                {parseFloat(stats.totalRepaid).toFixed(2)} ETH
              </p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg group-hover:bg-purple-200 transition-colors">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Credit Score */}
        <div className="stat-card group hover:scale-105 transition-transform duration-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-1">Credit Score</p>
              <p className={`text-3xl font-bold ${getCreditScoreColor(creditScore)}`}>
                {creditScore || '500'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {getCreditScoreLabel(creditScore || 500)}
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg group-hover:bg-yellow-200 transition-colors">
              <Award className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* My Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-xl font-bold text-gray-800 mb-4">My Loan Activity</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
              <span className="text-gray-700 font-medium">Total Loans</span>
              <span className="text-2xl font-bold text-green-600">{stats.myLoans}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
              <span className="text-gray-700 font-medium">Active Loans</span>
              <span className="text-2xl font-bold text-blue-600">{stats.myActiveLoans}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full btn-primary text-left flex items-center justify-between group">
              <span>Request a New Loan</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </button>
            <button className="w-full btn-secondary text-left flex items-center justify-between group">
              <span>Browse Available Loans</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </button>
            <button className="w-full btn-secondary text-left flex items-center justify-between group">
              <span>View My Profile</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </button>
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-br from-green-50 to-emerald-50">
          <h4 className="font-bold text-green-800 mb-2">🌱 For Farmers</h4>
          <p className="text-sm text-gray-700">
            Get fair loans with transparent terms. No hidden fees, no intermediaries.
          </p>
        </div>
        <div className="card bg-gradient-to-br from-blue-50 to-cyan-50">
          <h4 className="font-bold text-blue-800 mb-2">💰 For Lenders</h4>
          <p className="text-sm text-gray-700">
            Earn competitive returns while supporting farmers directly.
          </p>
        </div>
        <div className="card bg-gradient-to-br from-purple-50 to-pink-50">
          <h4 className="font-bold text-purple-800 mb-2">🔒 Secure & Transparent</h4>
          <p className="text-sm text-gray-700">
            All transactions on blockchain. Smart contracts ensure fairness.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

