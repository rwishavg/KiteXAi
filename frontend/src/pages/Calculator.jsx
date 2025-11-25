import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calculator as CalculatorIcon, TrendingUp, DollarSign, Calendar, Percent } from 'lucide-react';

export default function Calculator() {
  const [stocksValue, setStocksValue] = useState(0);
  const [mfValue, setMfValue] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Inputs
  const [years, setYears] = useState(10);
  const [stockSipAmount, setStockSipAmount] = useState(0);
  const [mfSipAmount, setMfSipAmount] = useState(0);
  const [stockRates, setStockRates] = useState({
    bear: 8,
    neutral: 12,
    bull: 18
  });
  const [mfRates, setMfRates] = useState({
    bear: 8,
    neutral: 12,
    bull: 15
  });

  // Results
  const [projections, setProjections] = useState({
    bear: 0,
    neutral: 0,
    bull: 0
  });

  useEffect(() => {
    fetchPortfolioValue();
  }, []);

  useEffect(() => {
    calculateProjections();
  }, [stocksValue, mfValue, years, stockSipAmount, mfSipAmount, stockRates, mfRates]);

  const fetchPortfolioValue = async () => {
    try {
      // Fetch stock holdings
      const stocksResponse = await axios.get('http://localhost:8000/api/holdings');
      const stocks = stocksResponse.data.data;
      const stocksTotal = stocks.reduce((acc, curr) => acc + (curr.last_price * curr.quantity), 0);
      setStocksValue(stocksTotal);

      // Fetch MF holdings
      const mfResponse = await axios.get('http://localhost:8000/api/mutual-funds');
      const mfs = mfResponse.data.data;
      const mfTotal = mfs.reduce((acc, curr) => acc + (curr.last_price * curr.quantity), 0);
      setMfValue(mfTotal);
    } catch (err) {
      console.error("Failed to fetch holdings", err);
    } finally {
      setLoading(false);
    }
  };

  const calculateFutureValue = (principal, monthlySip, annualRate, years) => {
    // Lump sum calculation (Compounded Annually)
    const lumpSumFV = principal * Math.pow((1 + annualRate / 100), years);

    // SIP calculation (Compounded Monthly)
    const i = annualRate / 100 / 12;
    const n = years * 12;
    
    let sipFV = 0;
    if (monthlySip > 0 && i > 0) {
      sipFV = monthlySip * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    } else if (monthlySip > 0 && i === 0) {
      sipFV = monthlySip * n;
    }

    return lumpSumFV + sipFV;
  };

  const calculateProjections = () => {
    const bearStocks = calculateFutureValue(stocksValue, stockSipAmount, stockRates.bear, years);
    const bearMF = calculateFutureValue(mfValue, mfSipAmount, mfRates.bear, years);
    
    const neutralStocks = calculateFutureValue(stocksValue, stockSipAmount, stockRates.neutral, years);
    const neutralMF = calculateFutureValue(mfValue, mfSipAmount, mfRates.neutral, years);
    
    const bullStocks = calculateFutureValue(stocksValue, stockSipAmount, stockRates.bull, years);
    const bullMF = calculateFutureValue(mfValue, mfSipAmount, mfRates.bull, years);

    setProjections({
      bear: bearStocks + bearMF,
      neutral: neutralStocks + neutralMF,
      bull: bullStocks + bullMF,
    });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const ResultCard = ({ title, value, rate, colorClass, bgClass }) => (
    <div className={`p-6 rounded-xl border ${bgClass} ${colorClass} transition-all hover:shadow-md`}>
      <h3 className="text-lg font-semibold mb-2">{title} Case</h3>
      <div className="text-3xl font-bold mb-1">{formatCurrency(value)}</div>
      <p className="text-sm opacity-80">@ {rate}% Annual Growth</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
          <CalculatorIcon size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Portfolio Calculator</h2>
          <p className="text-gray-600">Project your total wealth based on different market scenarios</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Inputs Section */}
        <div className="lg:col-span-1 space-y-6 bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Percent size={18} /> Configuration
          </h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Total Current Value</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
              <input
                type="number"
                value={Math.round(stocksValue + mfValue)}
                disabled
                className="w-full pl-8 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Stocks: {formatCurrency(stocksValue)} + MF: {formatCurrency(mfValue)}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Time Period (Years)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"><Calendar size={16}/></span>
              <input
                type="number"
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>
          </div>

          {/* Stocks Section */}
          <div className="pt-4 border-t border-gray-100">
            <h4 className="text-sm font-semibold text-gray-800 mb-3">📈 Stocks</h4>
            
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-600 mb-2">Monthly SIP</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setStockSipAmount(Math.max(0, stockSipAmount - 1000))}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                  type="button"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                  </svg>
                </button>
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                  <input
                    type="number"
                    value={stockSipAmount}
                    onChange={(e) => setStockSipAmount(Number(e.target.value))}
                    className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <button
                  onClick={() => setStockSipAmount(stockSipAmount + 1000)}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                  type="button"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Annual Growth Rates (%)</label>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Bear</label>
                  <input
                    type="number"
                    value={stockRates.bear}
                    onChange={(e) => setStockRates({...stockRates, bear: Number(e.target.value)})}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-red-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Neutral</label>
                  <input
                    type="number"
                    value={stockRates.neutral}
                    onChange={(e) => setStockRates({...stockRates, neutral: Number(e.target.value)})}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-blue-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Bull</label>
                  <input
                    type="number"
                    value={stockRates.bull}
                    onChange={(e) => setStockRates({...stockRates, bull: Number(e.target.value)})}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-green-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Mutual Funds Section */}
          <div className="pt-4 border-t border-gray-100">
            <h4 className="text-sm font-semibold text-gray-800 mb-3">🏦 Mutual Funds</h4>
            
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-600 mb-2">Monthly SIP</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMfSipAmount(Math.max(0, mfSipAmount - 1000))}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                  type="button"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                  </svg>
                </button>
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs">₹</span>
                  <input
                    type="number"
                    value={mfSipAmount}
                    onChange={(e) => setMfSipAmount(Number(e.target.value))}
                    className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <button
                  onClick={() => setMfSipAmount(mfSipAmount + 1000)}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                  type="button"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Annual Growth Rates (%)</label>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Bear</label>
                  <input
                    type="number"
                    value={mfRates.bear}
                    onChange={(e) => setMfRates({...mfRates, bear: Number(e.target.value)})}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-red-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Neutral</label>
                  <input
                    type="number"
                    value={mfRates.neutral}
                    onChange={(e) => setMfRates({...mfRates, neutral: Number(e.target.value)})}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-blue-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Bull</label>
                  <input
                    type="number"
                    value={mfRates.bull}
                    onChange={(e) => setMfRates({...mfRates, bull: Number(e.target.value)})}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-green-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ResultCard 
              title="Bear" 
              value={projections.bear} 
              rate={stockRates.bear} 
              colorClass="text-red-700 border-red-200" 
              bgClass="bg-red-50"
            />
            <ResultCard 
              title="Neutral" 
              value={projections.neutral} 
              rate={stockRates.neutral} 
              colorClass="text-blue-700 border-blue-200" 
              bgClass="bg-blue-50"
            />
            <ResultCard 
              title="Bull" 
              value={projections.bull} 
              rate={stockRates.bull} 
              colorClass="text-green-700 border-green-200" 
              bgClass="bg-green-50"
            />
          </div>

          {/* Summary / Chart Placeholder */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4">Investment Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-gray-600">Current Stocks Value</span>
                <span className="font-medium">{formatCurrency(stocksValue)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-gray-600">Current MF Value</span>
                <span className="font-medium">{formatCurrency(mfValue)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-gray-600">Stocks SIP Investment ({years} yrs)</span>
                <span className="font-medium">{formatCurrency(stockSipAmount * 12 * years)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-gray-600">MF SIP Investment ({years} yrs)</span>
                <span className="font-medium">{formatCurrency(mfSipAmount * 12 * years)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-gray-600">Total Invested Capital</span>
                <span className="font-bold text-gray-900">{formatCurrency(stocksValue + mfValue + (stockSipAmount * 12 * years) + (mfSipAmount * 12 * years))}</span>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
              <p>
                <strong>Note:</strong> Projections assume annual compounding for the lump sum and monthly compounding for SIPs. 
                Market investments are subject to risk.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
