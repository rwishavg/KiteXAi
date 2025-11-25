import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calculator as CalculatorIcon, TrendingUp, DollarSign, Calendar, Percent } from 'lucide-react';

export default function Calculator() {
  const [currentValue, setCurrentValue] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Inputs
  const [years, setYears] = useState(10);
  const [sipAmount, setSipAmount] = useState(0);
  const [rates, setRates] = useState({
    bear: 8,
    neutral: 12,
    bull: 18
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
  }, [currentValue, years, sipAmount, rates]);

  const fetchPortfolioValue = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/holdings');
      const holdings = response.data.data;
      // Calculate total current value (LTP * Qty)
      const total = holdings.reduce((acc, curr) => acc + (curr.last_price * curr.quantity), 0);
      setCurrentValue(total);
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
    // Formula: P * ((1+i)^n - 1) / i * (1+i)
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
    setProjections({
      bear: calculateFutureValue(currentValue, sipAmount, rates.bear, years),
      neutral: calculateFutureValue(currentValue, sipAmount, rates.neutral, years),
      bull: calculateFutureValue(currentValue, sipAmount, rates.bull, years),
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
          <h2 className="text-2xl font-bold text-gray-800">Forward Earning Calculator</h2>
          <p className="text-gray-600">Project your wealth based on different market scenarios</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Inputs Section */}
        <div className="lg:col-span-1 space-y-6 bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Percent size={18} /> Configuration
          </h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Current Investment</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
              <input
                type="number"
                value={Math.round(currentValue)}
                disabled
                className="w-full pl-8 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Fetched from your portfolio</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Time Period (Years)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"><Calendar size={16}/></span>
              <input
                type="number"
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Monthly SIP Amount</label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSipAmount(Math.max(0, sipAmount - 1000))}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                type="button"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </button>
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                <input
                  type="number"
                  value={sipAmount}
                  onChange={(e) => setSipAmount(Number(e.target.value))}
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
              <button
                onClick={() => setSipAmount(sipAmount + 1000)}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                type="button"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-gray-100">
            <p className="text-sm font-medium text-gray-700">Annual Growth Rates (%)</p>
            
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs text-gray-500 block mb-1">Bear</label>
                <input
                  type="number"
                  value={rates.bear}
                  onChange={(e) => setRates({...rates, bear: Number(e.target.value)})}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-red-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Neutral</label>
                <input
                  type="number"
                  value={rates.neutral}
                  onChange={(e) => setRates({...rates, neutral: Number(e.target.value)})}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Bull</label>
                <input
                  type="number"
                  value={rates.bull}
                  onChange={(e) => setRates({...rates, bull: Number(e.target.value)})}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:border-green-500 outline-none"
                />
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
              rate={rates.bear} 
              colorClass="text-red-700 border-red-200" 
              bgClass="bg-red-50"
            />
            <ResultCard 
              title="Neutral" 
              value={projections.neutral} 
              rate={rates.neutral} 
              colorClass="text-blue-700 border-blue-200" 
              bgClass="bg-blue-50"
            />
            <ResultCard 
              title="Bull" 
              value={projections.bull} 
              rate={rates.bull} 
              colorClass="text-green-700 border-green-200" 
              bgClass="bg-green-50"
            />
          </div>

          {/* Summary / Chart Placeholder */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4">Investment Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-gray-600">Current Portfolio Value</span>
                <span className="font-medium">{formatCurrency(currentValue)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-gray-600">Total SIP Investment ({years} yrs)</span>
                <span className="font-medium">{formatCurrency(sipAmount * 12 * years)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-gray-600">Total Invested Capital</span>
                <span className="font-bold text-gray-900">{formatCurrency(currentValue + (sipAmount * 12 * years))}</span>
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
