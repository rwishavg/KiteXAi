import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Newspaper, MessageSquare, Calculator } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import News from './pages/News';
import Chat from './pages/Chat';
import CalculatorPage from './pages/Calculator';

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
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <nav className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="KiteXAi Logo" className="w-8 h-8 rounded-lg" />
              <h1 className="text-2xl font-bold text-blue-600 tracking-tight">KiteXAi</h1>
            </div>
            <div className="flex space-x-2">
              <NavLink to="/" icon={LayoutDashboard} label="Dashboard" />
              <NavLink to="/news" icon={Newspaper} label="News" />
              <NavLink to="/calculator" icon={Calculator} label="Calculator" />
              <NavLink to="/chat" icon={MessageSquare} label="Chat" />
            </div>
          </div>
        </nav>

        <main className="flex-1 max-w-7xl mx-auto w-full p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/news" element={<News />} />
            <Route path="/calculator" element={<CalculatorPage />} />
            <Route path="/chat" element={<Chat />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
