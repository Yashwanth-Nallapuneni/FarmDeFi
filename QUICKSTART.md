# 🚀 Quick Start Guide - FarmDeFi

## ✅ System is Running!

Your decentralized lending platform is now live and running on your local machine!

### 🌐 Access the Application

**Open your browser and go to:** `http://localhost:5173`

### 📋 What's Running?

1. **Hardhat Blockchain Node** - Local Ethereum network (Port 8545)
2. **Smart Contracts** - Deployed and ready
   - FarmerLending: `0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512`
   - CreditScore: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
3. **React Frontend** - Beautiful UI (Port 5173)

### 🦊 Connect MetaMask

1. **Open MetaMask** browser extension
2. **Add Network** with these settings:
   - Network Name: `Hardhat Local`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `1337`
   - Currency Symbol: `ETH`

3. **Import Test Account** (optional, for testing):
   - Click "Import Account" in MetaMask
   - Private Key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
   - This account has 10,000 test ETH

### 🌟 Features to Try

#### As a Farmer (Borrower):
1. **Connect Wallet** - Click "Connect Wallet" button
2. **Create Profile** - Go to Profile tab and set up your farmer profile
3. **Request Loan** - Navigate to "Request Loan" tab
   - Enter loan amount (e.g., 1 ETH)
   - Choose interest rate (8-15%)
   - Select loan duration
   - Provide collateral (minimum 20%)
   - Add crop insurance (optional)
4. **View My Loans** - Track your loan status and make repayments

#### As a Lender (Investor):
1. **Browse Loans** - Go to "Fund Loans" tab
2. **Review Requests** - See loan details, farmer info, and terms
3. **Fund Loans** - Contribute any amount to help farmers
4. **Earn Returns** - Get repaid with interest automatically

### 🎨 Key Features

- ✅ **Direct P2P Lending** - No intermediaries
- ✅ **Smart Contract Automation** - Transparent and trustless
- ✅ **Collateral Management** - Secure loan protection
- ✅ **Credit Scoring System** - Build reputation over time
- ✅ **Crop Insurance** - Optional protection for loans
- ✅ **Multi-Lender Pooling** - Multiple lenders per loan
- ✅ **Beautiful UI** - Modern, responsive design

### 📊 Test Workflow

1. **As Farmer:**
   - Create profile
   - Request a loan of 1 ETH
   - Wait for funding

2. **As Lender (use different account):**
   - Switch MetaMask account
   - Fund the loan
   
3. **As Farmer (back to first account):**
   - View active loan in "My Loans"
   - Make repayments
   - Receive collateral back when fully repaid

### 🛑 Stopping the Application

To stop the application:
1. Find the running processes
2. Press `Ctrl+C` in the terminal windows
3. Or run: `pkill -f "hardhat node"` and `pkill -f "vite"`

### 🔄 Restarting

To restart everything:
```bash
cd /Users/yashwanth/Desktop/Akash-Prj

# Terminal 1 - Start blockchain
npx hardhat node

# Terminal 2 - Deploy contracts
npx hardhat run scripts/deploy.js --network localhost

# Terminal 3 - Start frontend
cd client && npm run dev
```

### 📱 Responsive Design

The application is fully responsive and works on:
- 💻 Desktop
- 📱 Tablet
- 📱 Mobile

### 🎯 Important Notes

- This is a **local development** environment
- All data is stored on your local blockchain
- Restarting the Hardhat node will **reset all data**
- Use test accounts with test ETH only
- Never use real private keys in development

### 🐛 Troubleshooting

**Problem: Can't connect wallet**
- Make sure MetaMask is installed
- Check that you're connected to the Hardhat network (Chain ID 1337)
- Verify the RPC URL is correct: `http://127.0.0.1:8545`

**Problem: Transaction fails**
- Make sure you have enough test ETH
- Check that the Hardhat node is running
- Try resetting your MetaMask account (Settings → Advanced → Reset Account)

**Problem: Page not loading**
- Verify the dev server is running on port 5173
- Check browser console for errors
- Clear browser cache and reload

### 💡 Tips

1. **Multiple Accounts**: Import multiple test accounts to simulate both farmers and lenders
2. **Credit Score**: Complete successful loans to build your credit score
3. **Collateral**: Higher collateral increases trust from lenders
4. **Insurance**: Consider adding insurance for larger loans
5. **Interest Rates**: Lower rates for better credit scores

### 🌾 Happy Farming!

Your decentralized lending platform is ready to empower farmers worldwide! 🚀

For more information, check out the README.md file.

