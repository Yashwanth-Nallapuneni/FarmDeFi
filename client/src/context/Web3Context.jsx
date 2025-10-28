import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserProvider, Contract, parseEther, formatEther } from 'ethers';
import toast from 'react-hot-toast';

// Import contract ABIs and addresses
import FarmerLendingABI from '../contracts/FarmerLending.json';
import CreditScoreABI from '../contracts/CreditScore.json';
import deployment from '../contracts/deployment.json';

const Web3Context = createContext();

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within Web3Provider');
  }
  return context;
};

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [farmerLendingContract, setFarmerLendingContract] = useState(null);
  const [creditScoreContract, setCreditScoreContract] = useState(null);
  const [balance, setBalance] = useState('0');
  const [isConnecting, setIsConnecting] = useState(false);
  const [chainId, setChainId] = useState(null);

  // Connect to MetaMask
  const connectWallet = async () => {
    if (!window.ethereum) {
      toast.error('Please install MetaMask to use this app!');
      return;
    }

    setIsConnecting(true);
    try {
      const browserProvider = new BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send('eth_requestAccounts', []);
      const network = await browserProvider.getNetwork();
      
      if (Number(network.chainId) !== 1338 && Number(network.chainId) !== 31337) {
        toast.error('Please connect to localhost:8545 (Chain ID: 1338)');
        setIsConnecting(false);
        return;
      }

      const userSigner = await browserProvider.getSigner();
      const userBalance = await browserProvider.getBalance(accounts[0]);

      setProvider(browserProvider);
      setSigner(userSigner);
      setAccount(accounts[0]);
      setBalance(formatEther(userBalance));
      setChainId(Number(network.chainId));

      // Initialize contracts
      const lendingContract = new Contract(
        deployment.contracts.FarmerLending.address,
        FarmerLendingABI,
        userSigner
      );

      const creditContract = new Contract(
        deployment.contracts.CreditScore.address,
        CreditScoreABI,
        userSigner
      );

      setFarmerLendingContract(lendingContract);
      setCreditScoreContract(creditContract);

      toast.success('Wallet connected successfully! 🎉');
    } catch (error) {
      console.error('Connection error:', error);
      toast.error('Failed to connect wallet');
    }
    setIsConnecting(false);
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setFarmerLendingContract(null);
    setCreditScoreContract(null);
    setBalance('0');
    toast.success('Wallet disconnected');
  };

  // Update balance
  const updateBalance = async () => {
    if (provider && account) {
      const userBalance = await provider.getBalance(account);
      setBalance(formatEther(userBalance));
    }
  };

  // Listen for account changes
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          connectWallet();
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      }
    };
  }, []);

  const value = {
    account,
    provider,
    signer,
    balance,
    farmerLendingContract,
    creditScoreContract,
    isConnecting,
    chainId,
    connectWallet,
    disconnectWallet,
    updateBalance,
    parseEther,
    formatEther
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
};

