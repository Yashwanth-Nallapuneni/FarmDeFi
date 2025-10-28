import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { Web3Provider } from './context/Web3Context';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import CreateLoan from './components/CreateLoan';
import AvailableLoans from './components/AvailableLoans';
import MyLoans from './components/MyLoans';
import Profile from './components/Profile';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'create':
        return <CreateLoan />;
      case 'available':
        return <AvailableLoans />;
      case 'myloans':
        return <MyLoans />;
      case 'profile':
        return <Profile />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Web3Provider>
      <div className="min-h-screen bg-farm-pattern">
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#fff',
              color: '#333',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              borderRadius: '8px',
              padding: '16px',
            },
            success: {
              iconTheme: {
                primary: '#22c55e',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
        
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />
        
        <main className="container mx-auto px-4 py-8 max-w-7xl">
          <div className="animate-fade-in">
            {renderContent()}
          </div>
        </main>

        <footer className="bg-white/50 backdrop-blur-sm border-t border-green-100 mt-16">
          <div className="container mx-auto px-4 py-6 max-w-7xl">
            <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-600">
              <p>© 2025 FarmDeFi. Empowering farmers through blockchain.</p>
              <p className="mt-2 md:mt-0">Built with ❤️ for farmers worldwide 🌾</p>
            </div>
          </div>
        </footer>
      </div>
    </Web3Provider>
  );
}

export default App;

