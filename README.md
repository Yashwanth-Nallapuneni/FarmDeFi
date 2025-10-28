# 🌾 FarmDeFi - Decentralized Lending Platform for Farmers

A blockchain-based lending platform that connects farmers directly with lenders, eliminating intermediaries and providing transparent, fair lending terms.

## 🌟 Features

- **Direct Peer-to-Peer Lending**: Farmers connect directly with lenders
- **Smart Contract Automation**: Automated loan management and repayment
- **Collateral Management**: Secure collateral tracking on blockchain
- **Credit Scoring System**: Transparent reputation system for farmers
- **Flexible Loan Terms**: Customizable interest rates and durations
- **Crop Insurance Integration**: Optional insurance for loan protection
- **Multi-Lender Pooling**: Multiple lenders can fund a single loan
- **Real-time Dashboard**: Beautiful UI showing all active loans and statistics

## 🚀 Quick Start

### For First-Time Setup

If you're cloning this repository, follow the **[SETUP.md](SETUP.md)** guide for detailed step-by-step instructions.

### Quick Run (If Already Set Up)

**Terminal 1** - Start blockchain:
```bash
npx hardhat node
```

**Terminal 2** - Deploy contracts:
```bash
npx hardhat run scripts/deploy.js --network localhost
```

**Terminal 3** - Start frontend:
```bash
cd client && npm run dev
```

Then open http://localhost:5173 and connect MetaMask to Chain ID 1338.

📖 **Need detailed instructions?** See [SETUP.md](SETUP.md)

## 📝 Smart Contracts

- **FarmerLending.sol**: Main lending contract with loan management
- **CreditScore.sol**: Reputation and credit scoring system
- **CollateralManager.sol**: Manages loan collateral

## 🏗️ Architecture

- **Blockchain**: Ethereum-compatible (Hardhat local network)
- **Smart Contracts**: Solidity 0.8.20
- **Frontend**: React + Vite + TailwindCSS
- **Web3**: Ethers.js v6

## 📄 License

MIT

