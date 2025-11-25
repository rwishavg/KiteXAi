import { useState, useEffect } from 'react';
import axios from 'axios';
import { TrendingUp, TrendingDown, RefreshCw, PieChart, Calendar, DollarSign, Percent } from 'lucide-react';

export default function MutualFunds() {
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Calculator State: Map of tradingsymbol -> { sip: 0, rate: 12 }
  const [fundInputs, setFundInputs] = useState({});
  const [years, setYears] = useState(10);
  const [totalFutureValue, setTotalFutureValue] = useState(0);

  useEffect(() => {
    fetchMutualFunds();
  }, []);

  useEffect(() => {
    calculateTotalFutureValue();
  }, [holdings, fundInputs, years]);

  const fetchMutualFunds = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:8000/api/mutual-funds');
      const data = response.data.data;
      setHoldings(data);
      
      // Initialize inputs for each fund
      const initialInputs = {};
      data.forEach(fund => {
        initialInputs[fund.tradingsymbol] = { sip: 0, rate: 12 };
      });
      setFundInputs(initialInputs);
      
      setError(null);
    } catch (err) {
      setError('Failed to fetch mutual funds.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (symbol, field, value) => {
    setFundInputs(prev => ({
      ...prev,
      [symbol]: {
        ...prev[symbol],
        [field]: Number(value)
      }
    }));
  };

  const calculateFutureValueForFund = (currentValue, sip, rate, years) => {
    // 1. Future Value of Current Lumpsum
    const lumpSumFV = currentValue * Math.pow((1 + rate / 100), years);

    // 2. Future Value of SIP
    const i = rate / 12 / 100;
    const n = years * 12;
    
    let sipFV = 0;
    if (sip > 0 && i > 0) {
      sipFV = sip * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    } else if (sip > 0 && i === 0) {
      sipFV = sip * n;
    }

    return lumpSumFV + sipFV;
  };

  const calculateTotalFutureValue = () => {
    let total = 0;
    holdings.forEach(fund => {
      const inputs = fundInputs[fund.tradingsymbol] || { sip: 0, rate: 12 };
      const currentValue = fund.last_price * fund.quantity;
      total += calculateFutureValueForFund(currentValue, inputs.sip, inputs.rate, years);
    });
    setTotalFutureValue(total);
  };

  const totalValue = holdings.reduce((acc, curr) => acc + (curr.last_price * curr.quantity), 0);
  const totalPnL = holdings.reduce((acc, curr) => acc + curr.pnl, 0);
  const isProfitable = totalPnL >= 0;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading mutual funds...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <PieChart className="text-blue-600" /> Mutual Funds
        </h2>
        <button 
          onClick={fetchMutualFunds} 
          className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all"
          title="Refresh"
        >
          <RefreshCw size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Column: Holdings List with Inputs */}
        <div className="lg:col-span-3 space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500 font-medium">Total MF Value</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{formatCurrency(totalValue)}</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500 font-medium">Net P&L</p>
              <div className={`flex items-center mt-2 ${isProfitable ? 'text-green-600' : 'text-red-600'}`}>
                {isProfitable ? <TrendingUp size={24} className="mr-2" /> : <TrendingDown size={24} className="mr-2" />}
                <p className="text-3xl font-bold">
                  {isProfitable ? '+' : ''}{formatCurrency(totalPnL)}
                </p>
              </div>
            </div>
          </div>

          {/* Holdings Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-semibold text-gray-800">Holdings & Projections</h3>
              <div className="text-sm text-gray-500">
                Adjust SIP & Rate for each fund below
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-sm">
                  <tr>
                    <th className="px-6 py-3 font-medium">Fund Name</th>
                    <th className="px-6 py-3 font-medium">Value</th>
                    <th className="px-6 py-3 font-medium w-40">Monthly SIP</th>
                    <th className="px-6 py-3 font-medium w-32">Exp. Rate %</th>
                    <th className="px-6 py-3 font-medium">Proj. Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {holdings.map((fund, index) => {
                    const currentValue = fund.last_price * fund.quantity;
                    const inputs = fundInputs[fund.tradingsymbol] || { sip: 0, rate: 12 };
                    const projectedValue = calculateFutureValueForFund(currentValue, inputs.sip, inputs.rate, years);

                    return (
                      <tr key={index} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{fund.fund_name || fund.tradingsymbol}</div>
                          <div className="text-xs text-gray-500">{fund.tradingsymbol}</div>
                        </td>
                        <td className="px-6 py-4 font-medium text-gray-900">{formatCurrency(currentValue)}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleInputChange(fund.tradingsymbol, 'sip', Math.max(0, inputs.sip - 1000))}
                              className="p-1 border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                              type="button"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                              </svg>
                            </button>
                            <div className="relative flex-1">
                              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
                              <input 
                                type="number" 
                                value={inputs.sip}
                                onChange={(e) => handleInputChange(fund.tradingsymbol, 'sip', e.target.value)}
                                className="w-full pl-5 pr-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                            </div>
                            <button
                              onClick={() => handleInputChange(fund.tradingsymbol, 'sip', inputs.sip + 1000)}
                              className="p-1 border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                              type="button"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                              </svg>
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleInputChange(fund.tradingsymbol, 'rate', Math.max(0, inputs.rate - 1))}
                              className="p-1 border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                              type="button"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                              </svg>
                            </button>
                            <div className="relative flex-1">
                              <input 
                                type="number" 
                                value={inputs.rate}
                                onChange={(e) => handleInputChange(fund.tradingsymbol, 'rate', e.target.value)}
                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                            </div>
                            <button
                              onClick={() => handleInputChange(fund.tradingsymbol, 'rate', inputs.rate + 1)}
                              className="p-1 border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                              type="button"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                              </svg>
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-medium text-blue-600">
                          {formatCurrency(projectedValue)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Global Settings & Total */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-24">
            <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
              <TrendingUp className="text-blue-600" /> Total Projection
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time Horizon (Years)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"><Calendar size={16}/></span>
                  <input
                    type="number"
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value))}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Applies to all funds
                </p>
              </div>

              <div className="pt-6 border-t border-gray-100">
                <p className="text-sm text-gray-500 mb-1">Total Projected Value</p>
                <p className="text-3xl font-bold text-blue-600">{formatCurrency(totalFutureValue)}</p>
                <p className="text-xs text-gray-400 mt-2">
                  Sum of all individual fund projections
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
