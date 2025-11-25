import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Newspaper, MessageSquare, Calculator, PieChart } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import News from './pages/News';
import Chat from './pages/Chat';
import CalculatorPage from './pages/Calculator';
import MutualFunds from './pages/MutualFunds';

function NavLink({ to, icon: Icon, label }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link 
      to={to} 
      className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
        isActive 
          ? 'bg-blue-600 text-white' 
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </Link>
  );
}

function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <nav className="bg-white border-b border-gray-200 px-4 md:px-6 py-4 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="KiteXAi Logo" className="w-8 h-8 rounded-lg" />
              <h1 className="text-xl md:text-2xl font-bold text-blue-600 tracking-tight">KiteXAi</h1>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex space-x-2">
              <NavLink to="/" icon={LayoutDashboard} label="Stocks" />
              <NavLink to="/news" icon={Newspaper} label="News" />
              <NavLink to="/mutual-funds" icon={PieChart} label="Mutual Funds" />
              <NavLink to="/calculator" icon={Calculator} label="Calculator" />
              <NavLink to="/chat" icon={MessageSquare} label="Chat" />
            </div>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {isMobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>

          {/* Mobile Navigation Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden mt-4 pb-4 border-t border-gray-100 pt-4 space-y-2">
              <NavLink to="/" icon={LayoutDashboard} label="Stocks" />
              <NavLink to="/news" icon={Newspaper} label="News" />
              <NavLink to="/mutual-funds" icon={PieChart} label="Mutual Funds" />
              <NavLink to="/calculator" icon={Calculator} label="Calculator" />
              <NavLink to="/chat" icon={MessageSquare} label="Chat" />
            </div>
          )}
        </nav>

        <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/news" element={<News />} />
            <Route path="/mutual-funds" element={<MutualFunds />} />
            <Route path="/calculator" element={<CalculatorPage />} />
            <Route path="/chat" element={<Chat />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
