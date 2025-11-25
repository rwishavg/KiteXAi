import { useEffect, useState } from 'react';
import axios from 'axios';
import { ExternalLink, Clock, RefreshCw } from 'lucide-react';

export default function News() {
  const [newsData, setNewsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [holdings, setHoldings] = useState([]);

  const fetchNewsForHoldings = async () => {
    setLoading(true);
    try {
      // First fetch holdings
      const holdingsResponse = await axios.get('http://localhost:8000/api/holdings');
      const stocks = holdingsResponse.data.data;
      setHoldings(stocks);
      
      // Then fetch news for each stock
      const newsPromises = stocks.slice(0, 5).map(async (stock) => {
        try {
          const response = await axios.get(`http://localhost:8000/api/news/${stock.tradingsymbol}`);
          return {
            symbol: stock.tradingsymbol,
            articles: response.data.data.slice(0, 3) // Limit to 3 articles per stock
          };
        } catch (err) {
          console.error(`Failed to fetch news for ${stock.tradingsymbol}`, err);
          return { symbol: stock.tradingsymbol, articles: [] };
        }
      });
      
      const allNews = await Promise.all(newsPromises);
      setNewsData(allNews);
    } catch (err) {
      console.error("Failed to fetch holdings or news", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNewsForHoldings();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Market News</h2>
          <p className="text-sm text-gray-600 mt-1">Latest updates for your holdings</p>
        </div>
        
        <button 
          onClick={fetchNewsForHoldings}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          Refresh News
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-20 mb-4"></div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {newsData.map((stockNews) => (
            <div key={stockNews.symbol} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-3">
                <h3 className="text-lg font-bold text-white">{stockNews.symbol}</h3>
              </div>
              <div className="p-4">
                {stockNews.articles.length === 0 ? (
                  <p className="text-gray-500 text-sm">No news available</p>
                ) : (
                  <div className="space-y-4">
                    {stockNews.articles.map((article, idx) => (
                      <a 
                        key={idx}
                        href={article.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="block group"
                      >
                        <h4 className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
                          {article.title}
                        </h4>
                        <div className="flex items-center text-xs text-gray-500 gap-2">
                          <Clock size={12} />
                          <span>{new Date(article.published).toLocaleDateString()}</span>
                          <ExternalLink size={12} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && newsData.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No holdings found. Please connect to Zerodha to view news.</p>
        </div>
      )}
    </div>
  );
}
