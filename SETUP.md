# 🚀 Setup Guide - FarmDeFi

Complete guide to clone and run the FarmDeFi decentralized lending platform on your local machine.

## 📋 Prerequisites

Before you begin, make sure you have installed:

- **Node.js** v16 or higher ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)
- **Git** ([Download](https://git-scm.com/))
- **MetaMask** browser extension ([Install](https://metamask.io/))

### Verify Installation

```bash
node --version    # Should be v16 or higher
npm --version     # Should be v8 or higher
git --version     # Any recent version
```

---

## 📥 Step 1: Clone the Repository

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/farmdefi-lending.git

# Navigate to the project directory
cd farmdefi-lending
```

---

## 📦 Step 2: Install Dependencies

### Option A: Automated Installation (Recommended)

Run the installation script:

```bash
chmod +x install.sh
./install.sh
```

The script will:
- Check prerequisites (Node.js, npm)
- Install all backend dependencies
- Install all frontend dependencies
- Show you next steps

### Option B: Manual Installation

**Install Backend Dependencies:**

```bash
npm install
```

This will install:
- Hardhat (Ethereum development environment)
- OpenZeppelin contracts
- All required dev dependencies

**Install Frontend Dependencies:**

```bash
cd client
npm install
cd ..
```

This will install:
- React
- Vite
- TailwindCSS
- Ethers.js
- Other frontend dependencies

---

## 🔧 Step 3: Start the Local Blockchain

Open a **new terminal window** and run:

```bash
npx hardhat node
```

You should see:
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
...
```

**⚠️ Keep this terminal running!** The blockchain needs to stay active.

---

## 📝 Step 4: Deploy Smart Contracts

Open a **second terminal window** and run:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

You should see:
```
🚀 Deploying FarmDeFi contracts...
✅ CreditScore deployed to: 0x5FbDB...
✅ FarmerLending deployed to: 0xe7f17...
🎉 Deployment complete!
```

---

## 🌐 Step 5: Start the Frontend

In the **same terminal** (or a third one), run:

```bash
cd client
npm run dev
```

You should see:
```
VITE v5.4.21  ready in 426 ms
➜  Local:   http://localhost:5173/
```

---

## 🦊 Step 6: Configure MetaMask

### Add Local Network

1. **Open MetaMask** extension
2. Click the **network dropdown** (top left)
3. Click **"Add network"** → **"Add a network manually"**
4. Enter these details:

```
Network name:          FarmDeFi Local
New RPC URL:           http://127.0.0.1:8545
Chain ID:              1338
Currency symbol:       ETH
Block explorer URL:    (leave blank)
```

5. Click **"Save"**

### Import Test Account

1. In MetaMask, click the **account icon** (top right)
2. Click **"Import Account"**
3. Select **"Private Key"**
4. Paste this test private key:

```
0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

5. Click **"Import"**

You should now see **~10,000 ETH** in your account! 💰

---

## 🎯 Step 7: Connect and Use the App

1. **Open your browser** to http://localhost:5173
2. **Click "Connect Wallet"** in the top right
3. **Select your imported account** in MetaMask
4. **Click "Connect"**

✅ You're now ready to use FarmDeFi!

---

## 📱 Quick Start Guide

### As a Farmer (Borrower)

1. **Go to "Profile" tab** → Create your farmer profile
   - Location: e.g., "California, USA"
   - Farm Size: e.g., "100" acres

2. **Go to "Request Loan" tab**
   - Enter amount: e.g., `0.5` ETH
   - Set interest rate: e.g., `12%`
   - Choose duration: e.g., `180 days`
   - Collateral auto-calculates (minimum 20%)
   - Optional: Enable crop insurance (+3% premium)
   
3. **Submit the request**

### As a Lender (Investor)

1. **Import a second test account** in MetaMask:
   ```
   Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
   ```

2. **Switch to this account** in MetaMask
3. **Refresh the page** and connect
4. **Go to "Fund Loans" tab**
5. **Browse available loans** and click "Fund This Loan"
6. **Enter amount** and confirm

### Repay a Loan

1. **Switch back** to the farmer account
2. **Go to "My Loans" tab**
3. **Click "Make Repayment"**
4. **Enter amount** and confirm
5. Get your collateral back when fully repaid! 🎉

---

## 🐛 Troubleshooting

### Problem: "Cannot connect wallet"

**Solution:**
- Make sure MetaMask is on the "FarmDeFi Local" network (Chain ID: 1338)
- Check that the Hardhat node is running (`npx hardhat node`)
- Try disconnecting and reconnecting your wallet

### Problem: "Insufficient funds" or "0 ETH balance"

**Solution:**
- Make sure you imported the correct test account
- Verify you're on Chain ID 1338
- The test account should show ~10,000 ETH

### Problem: "Transaction failed"

**Solution:**
- In MetaMask: Settings → Advanced → "Clear activity tab data"
- This resets the nonce for the local network
- Try the transaction again

### Problem: "Failed to load contracts"

**Solution:**
- Make sure you deployed the contracts: `npx hardhat run scripts/deploy.js --network localhost`
- Check that `client/src/contracts/deployment.json` exists
- Restart the frontend: `cd client && npm run dev`

### Problem: "Port already in use"

**Solution:**
- Kill the process using the port:
  ```bash
  # For port 8545 (Hardhat)
  lsof -ti:8545 | xargs kill -9
  
  # For port 5173 (Vite)
  lsof -ti:5173 | xargs kill -9
  ```

---

## 🔄 Restarting the Application

If you stop the application, restart it with:

**Terminal 1 - Blockchain:**
```bash
npx hardhat node
```

**Terminal 2 - Deploy Contracts:**
```bash
npx hardhat run scripts/deploy.js --network localhost
```

**Terminal 3 - Frontend:**
```bash
cd client
npm run dev
```

---

## 🛑 Stopping the Application

Press `Ctrl+C` in each terminal window.

Or run:
```bash
# Kill all processes
pkill -f "hardhat node"
pkill -f "vite"
```

---

## 📚 Additional Resources

- **Hardhat Documentation:** https://hardhat.org/docs
- **React Documentation:** https://react.dev
- **Ethers.js Documentation:** https://docs.ethers.org
- **MetaMask Guide:** https://metamask.io/faqs/

---

## 💡 Tips

1. **Use multiple accounts:** Import 2-3 test accounts to simulate farmers and lenders
2. **Credit score:** Complete loans successfully to improve credit score (500 → 1000)
3. **Insurance:** Consider adding insurance for larger loans
4. **Network reset:** Restarting Hardhat node will reset all blockchain data
5. **Browser console:** Press F12 to see detailed logs and errors

---

## 🎓 Testing Workflow

Try this complete workflow to test all features:

1. **Account 1 (Farmer):**
   - Create profile
   - Request 1 ETH loan at 12% for 180 days
   - Add insurance

2. **Account 2 (Lender):**
   - Fund the 1 ETH loan

3. **Account 1 (Farmer):**
   - View active loan in "My Loans"
   - Make partial repayment (0.5 ETH)
   - Make full repayment
   - Receive collateral back
   - Check improved credit score

4. **Account 3 (Second Farmer):**
   - Request loan without profile
   - See default credit score of 500

---

## 🌟 Features You Can Test

- ✅ Create farmer profile with location and farm size
- ✅ Request loans with custom terms
- ✅ Add collateral (minimum 20% of loan)
- ✅ Purchase crop insurance (3% premium)
- ✅ Multi-lender funding (multiple people can fund one loan)
- ✅ Partial and full repayments
- ✅ Credit score tracking (0-1000 points)
- ✅ Automatic collateral return on full repayment
- ✅ Default handling after loan period expires
- ✅ Real-time dashboard with statistics

---

## 📞 Need Help?

If you encounter any issues:

1. Check the troubleshooting section above
2. Look at the browser console (F12) for error messages
3. Check the Hardhat terminal for blockchain errors
4. Make sure all three components are running (blockchain, contracts, frontend)

---

## 🎉 Happy Testing!

You're all set! Explore the FarmDeFi platform and experience decentralized lending for farmers. 🌾

For more details, check out the [README.md](README.md) file.

