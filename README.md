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

### Prerequisites
- Node.js v16 or higher
- npm or yarn
- MetaMask browser extension

### Installation

1. Install dependencies:
```bash
npm install
cd client && npm install && cd ..
```

2. Start local blockchain and deploy contracts:
```bash
npm run node
```

3. In a new terminal, deploy contracts and start the frontend:
```bash
npm run deploy
npm run client
```

4. Open your browser to `http://localhost:5173`

5. Connect MetaMask to localhost:8545 (Chain ID: 1337)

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

