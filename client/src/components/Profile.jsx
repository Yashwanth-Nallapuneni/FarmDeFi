import { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { User, AlertCircle, Award, TrendingUp, MapPin, Maximize } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { account, creditScoreContract, farmerLendingContract, formatEther } = useWeb3();
  const [profile, setProfile] = useState(null);
  const [hasProfile, setHasProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    farmLocation: '',
    farmSize: '',
  });

  useEffect(() => {
    if (creditScoreContract && account) {
      loadProfile();
    }
  }, [creditScoreContract, account]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const profileData = await creditScoreContract.getProfile(account);
      
      if (profileData.totalLoans > 0 || profileData.farmLocation !== '') {
        setProfile({
          totalLoans: Number(profileData.totalLoans),
          successfulLoans: Number(profileData.successfulLoans),
          defaultedLoans: Number(profileData.defaultedLoans),
          totalBorrowed: formatEther(profileData.totalBorrowed),
          totalRepaid: formatEther(profileData.totalRepaid),
          creditScore: Number(profileData.creditScore),
          isVerified: profileData.isVerified,
          farmLocation: profileData.farmLocation,
          farmSize: Number(profileData.farmSize),
        });
        setHasProfile(true);
      } else {
        setHasProfile(false);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      setHasProfile(false);
    }
    setLoading(false);
  };

  const handleCreateProfile = async (e) => {
    e.preventDefault();
    
    if (!formData.farmLocation || !formData.farmSize) {
      toast.error('Please fill in all fields');
      return;
    }

    setCreating(true);
    const toastId = toast.loading('Creating profile...');

    try {
      const tx = await creditScoreContract.createProfile(
        formData.farmLocation,
        formData.farmSize
      );
      await tx.wait();

      toast.success('Profile created successfully! 🎉', { id: toastId });
      loadProfile();
    } catch (error) {
      console.error('Error creating profile:', error);
      toast.error(error.reason || 'Failed to create profile', { id: toastId });
    }
    setCreating(false);
  };

  const getCreditScoreColor = (score) => {
    if (score >= 750) return 'from-green-500 to-emerald-500';
    if (score >= 650) return 'from-blue-500 to-cyan-500';
    if (score >= 550) return 'from-yellow-500 to-orange-500';
    if (score >= 400) return 'from-orange-500 to-red-500';
    return 'from-red-500 to-pink-500';
  };

  const getCreditScoreLabel = (score) => {
    if (score >= 750) return 'Excellent';
    if (score >= 650) return 'Good';
    if (score >= 550) return 'Average';
    if (score >= 400) return 'Below Average';
    return 'Poor';
  };

  const getRecommendedRate = (score) => {
    if (score >= 750) return '5%';
    if (score >= 650) return '8%';
    if (score >= 550) return '12%';
    if (score >= 400) return '15%';
    return '20%';
  };

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Connect Your Wallet</h2>
        <p className="text-gray-600">Please connect your wallet to view your profile</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="card animate-shimmer h-96"></div>
      </div>
    );
  }

  if (!hasProfile) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card">
          <div className="text-center mb-8">
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-4 rounded-full inline-block mb-4">
              <User className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Create Your Profile</h2>
            <p className="text-gray-600">
              Set up your farmer profile to start requesting loans
            </p>
          </div>

          <form onSubmit={handleCreateProfile} className="space-y-6">
            <div>
              <label className="label">
                Farm Location <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.farmLocation}
                onChange={(e) => setFormData({ ...formData, farmLocation: e.target.value })}
                placeholder="e.g., Punjab, India"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="label">
                Farm Size (acres) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.farmSize}
                onChange={(e) => setFormData({ ...formData, farmSize: e.target.value })}
                placeholder="e.g., 50"
                min="0"
                className="input-field"
                required
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="btn-primary w-full text-lg py-4"
            >
              {creating ? 'Creating Profile...' : 'Create Profile'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl">
              <User className="w-12 h-12" />
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-2">Farmer Profile</h2>
              <p className="text-green-100 flex items-center gap-2">
                {account.slice(0, 10)}...{account.slice(-8)}
                {profile.isVerified && (
                  <span className="badge bg-white/20 text-white backdrop-blur-sm">
                    ✓ Verified
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Credit Score Card */}
      <div className="card">
        <h3 className="text-2xl font-bold text-gray-800 mb-6">Credit Score</h3>
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
            <div className={`w-48 h-48 rounded-full bg-gradient-to-br ${getCreditScoreColor(profile.creditScore)} p-1`}>
              <div className="w-full h-full bg-white rounded-full flex flex-col items-center justify-center">
                <Award className="w-12 h-12 text-gray-400 mb-2" />
                <p className="text-5xl font-bold text-gray-800">{profile.creditScore}</p>
                <p className="text-sm text-gray-600">out of 1000</p>
              </div>
            </div>
          </div>

          <div className="flex-1 w-full">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-700 font-medium">Credit Rating</span>
                  <span className="font-bold text-gray-800">
                    {getCreditScoreLabel(profile.creditScore)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`bg-gradient-to-r ${getCreditScoreColor(profile.creditScore)} h-3 rounded-full transition-all duration-500`}
                    style={{ width: `${(profile.creditScore / 1000) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Recommended Rate</p>
                  <p className="text-2xl font-bold text-green-600">
                    {getRecommendedRate(profile.creditScore)}
                  </p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Success Rate</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {profile.totalLoans > 0
                      ? ((profile.successfulLoans / profile.totalLoans) * 100).toFixed(0)
                      : '0'}%
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Farm Details */}
      <div className="card">
        <h3 className="text-2xl font-bold text-gray-800 mb-6">Farm Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-green-100 p-4 rounded-lg">
              <MapPin className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Location</p>
              <p className="text-xl font-bold text-gray-800">{profile.farmLocation}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 p-4 rounded-lg">
              <Maximize className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Farm Size</p>
              <p className="text-xl font-bold text-gray-800">{profile.farmSize} acres</p>
            </div>
          </div>
        </div>
      </div>

      {/* Loan Statistics */}
      <div className="card">
        <h3 className="text-2xl font-bold text-gray-800 mb-6">Loan Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="stat-card">
            <p className="text-sm text-gray-600 mb-1">Total Loans</p>
            <p className="text-3xl font-bold text-gray-800">{profile.totalLoans}</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-gray-600 mb-1">Successful</p>
            <p className="text-3xl font-bold text-green-600">{profile.successfulLoans}</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-gray-600 mb-1">Defaulted</p>
            <p className="text-3xl font-bold text-red-600">{profile.defaultedLoans}</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-gray-600 mb-1">Total Borrowed</p>
            <p className="text-2xl font-bold text-blue-600">
              {parseFloat(profile.totalBorrowed).toFixed(2)} ETH
            </p>
          </div>
        </div>
      </div>

      {/* Financial Overview */}
      <div className="card">
        <h3 className="text-2xl font-bold text-gray-800 mb-6">Financial Overview</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-blue-600" />
              <span className="font-medium text-gray-700">Total Borrowed</span>
            </div>
            <span className="text-2xl font-bold text-blue-600">
              {parseFloat(profile.totalBorrowed).toFixed(4)} ETH
            </span>
          </div>
          <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-green-600" />
              <span className="font-medium text-gray-700">Total Repaid</span>
            </div>
            <span className="text-2xl font-bold text-green-600">
              {parseFloat(profile.totalRepaid).toFixed(4)} ETH
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

