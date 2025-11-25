import { useEffect, useState } from 'react';
import axios from 'axios';
import { TrendingUp, TrendingDown, RefreshCw, LogOut } from 'lucide-react';

export default function Dashboard() {
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  const checkConnection = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/status');
      setIsConnected(response.data.connected);
      return response.data.connected;
    } catch (err) {
      console.error("Failed to check status", err);
      return false;
    }
  };

  const fetchHoldings = async () => {
    setLoading(true);
    try {
      const connected = await checkConnection();
      // If not connected, we might still get mock data from the backend, 
      // but let's try to fetch anyway.
      const response = await axios.get('http://localhost:8000/api/holdings');
      setHoldings(response.data.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch holdings. Please check backend connection.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/login');
      window.location.href = response.data.login_url;
    } catch (err) {
      console.error("Failed to get login URL", err);
      alert("Failed to initiate login");
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:8000/api/logout');
      setIsConnected(false);
      setHoldings([]);
      window.location.reload();
    } catch (err) {
      console.error("Failed to logout", err);
    }
  };

  useEffect(() => {
    fetchHoldings();
  }, []);

  const totalValue = holdings.reduce((acc, curr) => acc + (curr.last_price * curr.quantity), 0);
  const totalPnL = holdings.reduce((acc, curr) => acc + curr.pnl, 0);
  const isProfitable = totalPnL >= 0;

  // Show authentication overlay if not connected
  if (!isConnected && !loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 max-w-md text-center">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect to Zerodha</h2>
          <p className="text-gray-600 mb-6">
            Please authenticate with your Zerodha account to view your portfolio and holdings.
          </p>
          <button 
            onClick={handleLogin}
            className="w-full px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium shadow-sm"
          >
            Connect Zerodha Account
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your portfolio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Portfolio Overview</h2>
        <div className="flex gap-2">
          <button 
            onClick={fetchHoldings} 
            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all"
            title="Refresh Holdings"
          >
            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
          </button>
          <button 
            onClick={handleLogout} 
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
            title="Logout"
          >
            <LogOut size={18} />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 font-medium">Total Investment Value</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">₹{totalValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 font-medium">Total P&L</p>
          <div className={`flex items-center mt-2 ${isProfitable ? 'text-green-600' : 'text-red-600'}`}>
            {isProfitable ? <TrendingUp size={24} className="mr-2" /> : <TrendingDown size={24} className="mr-2" />}
            <p className="text-3xl font-bold">
              {isProfitable ? '+' : ''}₹{totalPnL.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 font-medium">Holdings Count</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{holdings.length}</p>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">Holdings</h3>
        </div>
        
        {error ? (
          <div className="p-8 text-center text-red-500">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-600 text-sm">
                <tr>
                  <th className="px-6 py-3 font-medium">Instrument</th>
                  <th className="px-6 py-3 font-medium">Qty</th>
                  <th className="px-6 py-3 font-medium">Avg. Cost</th>
                  <th className="px-6 py-3 font-medium">LTP</th>
                  <th className="px-6 py-3 font-medium">Cur. Value</th>
                  <th className="px-6 py-3 font-medium">P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {holdings.map((stock, index) => {
                  const currentValue = stock.last_price * stock.quantity;
                  const isStockProfitable = stock.pnl >= 0;
                  
                  return (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">{stock.tradingsymbol}</td>
                      <td className="px-6 py-4 text-gray-600">{stock.quantity}</td>
                      <td className="px-6 py-4 text-gray-600">₹{stock.average_price.toFixed(2)}</td>
                      <td className="px-6 py-4 text-gray-600">₹{stock.last_price.toFixed(2)}</td>
                      <td className="px-6 py-4 text-gray-900 font-medium">₹{currentValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                      <td className={`px-6 py-4 font-medium ${isStockProfitable ? 'text-green-600' : 'text-red-600'}`}>
                        {isStockProfitable ? '+' : ''}₹{stock.pnl.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
