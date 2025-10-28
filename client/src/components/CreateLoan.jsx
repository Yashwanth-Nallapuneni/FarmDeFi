import { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { Send, AlertCircle, Shield, Info } from 'lucide-react';
import toast from 'react-hot-toast';

const CreateLoan = () => {
  const { account, farmerLendingContract, parseEther, updateBalance } = useWeb3();
  const [formData, setFormData] = useState({
    amount: '',
    interestRate: '12',
    duration: '180',
    collateral: '',
    cropType: '0',
    purpose: '',
    insurance: false,
  });
  const [loading, setLoading] = useState(false);

  const cropTypes = [
    'Wheat', 'Rice', 'Corn', 'Cotton', 'Sugarcane', 'Vegetables', 'Fruits', 'Other'
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Auto-calculate minimum collateral (20% of loan amount)
    if (name === 'amount' && value) {
      const minCollateral = (parseFloat(value) * 0.2).toFixed(4);
      setFormData(prev => ({
        ...prev,
        collateral: minCollateral
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!account) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!formData.amount || !formData.collateral || !formData.purpose) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (parseFloat(formData.collateral) < parseFloat(formData.amount) * 0.2) {
      toast.error('Collateral must be at least 20% of loan amount');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Creating loan request...');

    try {
      const loanAmount = parseEther(formData.amount);
      const collateralAmount = parseEther(formData.collateral);
      const interestRate = Math.floor(parseFloat(formData.interestRate) * 100); // Convert to basis points
      
      // Calculate total ETH needed (collateral + optional insurance premium)
      let totalValue = collateralAmount;
      if (formData.insurance) {
        const insurancePremium = loanAmount * 3n / 100n; // 3% premium
        totalValue = collateralAmount + insurancePremium;
      }

      const tx = await farmerLendingContract.requestLoan(
        loanAmount,
        interestRate,
        formData.duration,
        collateralAmount,
        formData.cropType,
        formData.purpose,
        formData.insurance,
        { value: totalValue }
      );

      await tx.wait();
      
      toast.success('Loan request created successfully! 🎉', { id: toastId });
      
      // Reset form
      setFormData({
        amount: '',
        interestRate: '12',
        duration: '180',
        collateral: '',
        cropType: '0',
        purpose: '',
        insurance: false,
      });

      updateBalance();
    } catch (error) {
      console.error('Error creating loan:', error);
      toast.error(error.reason || 'Failed to create loan request', { id: toastId });
    }
    setLoading(false);
  };

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Connect Your Wallet</h2>
        <p className="text-gray-600">Please connect your wallet to request a loan</p>
      </div>
    );
  }

  const calculateTotalCost = () => {
    if (!formData.amount) return 0;
    const collateral = parseFloat(formData.collateral) || 0;
    const insurance = formData.insurance ? parseFloat(formData.amount) * 0.03 : 0;
    return (collateral + insurance).toFixed(4);
  };

  const calculateTotalRepayment = () => {
    if (!formData.amount || !formData.interestRate || !formData.duration) return 0;
    const principal = parseFloat(formData.amount);
    const rate = parseFloat(formData.interestRate) / 100;
    const days = parseFloat(formData.duration);
    const interest = (principal * rate * days) / 365;
    return (principal + interest).toFixed(4);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-3 rounded-xl">
            <Send className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Request a Loan</h2>
            <p className="text-gray-600">Fill in the details to create your loan request</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Loan Amount */}
          <div>
            <label className="label">
              Loan Amount (ETH) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="e.g., 1.0"
              step="0.0001"
              min="0"
              className="input-field"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Interest Rate */}
            <div>
              <label className="label">
                Interest Rate (% per year)
              </label>
              <input
                type="number"
                name="interestRate"
                value={formData.interestRate}
                onChange={handleChange}
                placeholder="e.g., 12"
                step="0.1"
                min="0"
                max="50"
                className="input-field"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Recommended: 5-20% based on your credit score
              </p>
            </div>

            {/* Duration */}
            <div>
              <label className="label">
                Loan Duration (days)
              </label>
              <select
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                className="input-field"
                required
              >
                <option value="90">90 days (3 months)</option>
                <option value="180">180 days (6 months)</option>
                <option value="270">270 days (9 months)</option>
                <option value="365">365 days (1 year)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Collateral */}
            <div>
              <label className="label">
                Collateral Amount (ETH) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="collateral"
                value={formData.collateral}
                onChange={handleChange}
                placeholder="Minimum 20% of loan"
                step="0.0001"
                min="0"
                className="input-field"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Minimum: {formData.amount ? (parseFloat(formData.amount) * 0.2).toFixed(4) : '0'} ETH
              </p>
            </div>

            {/* Crop Type */}
            <div>
              <label className="label">
                Crop Type
              </label>
              <select
                name="cropType"
                value={formData.cropType}
                onChange={handleChange}
                className="input-field"
                required
              >
                {cropTypes.map((crop, index) => (
                  <option key={index} value={index}>{crop}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Purpose */}
          <div>
            <label className="label">
              Loan Purpose <span className="text-red-500">*</span>
            </label>
            <textarea
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              placeholder="Describe what you'll use the loan for (e.g., buying seeds, equipment, irrigation)"
              rows="4"
              className="input-field"
              required
            />
          </div>

          {/* Insurance Option */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                name="insurance"
                id="insurance"
                checked={formData.insurance}
                onChange={handleChange}
                className="mt-1 w-4 h-4 text-green-600 rounded focus:ring-green-500"
              />
              <div className="flex-1">
                <label htmlFor="insurance" className="font-semibold text-gray-800 flex items-center gap-2 cursor-pointer">
                  <Shield className="w-5 h-5 text-blue-600" />
                  Add Crop Insurance (Optional)
                </label>
                <p className="text-sm text-gray-600 mt-1">
                  Protect your loan with crop insurance. Premium: 3% of loan amount
                  {formData.amount && ` (${(parseFloat(formData.amount) * 0.03).toFixed(4)} ETH)`}
                </p>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border border-green-200">
            <div className="flex items-center gap-2 mb-4">
              <Info className="w-5 h-5 text-green-600" />
              <h3 className="font-bold text-gray-800">Loan Summary</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">You'll receive</p>
                <p className="text-2xl font-bold text-green-600">
                  {formData.amount || '0'} ETH
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total to repay</p>
                <p className="text-2xl font-bold text-orange-600">
                  {calculateTotalRepayment()} ETH
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Upfront cost</p>
                <p className="text-2xl font-bold text-blue-600">
                  {calculateTotalCost()} ETH
                </p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full text-lg py-4 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Creating Request...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Create Loan Request
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateLoan;

