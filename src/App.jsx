import { useState, useEffect } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import PriceChart from './components/PriceChart';
import Favorites from './components/Favorites';
import Portfolio from './components/Portfolio';
import News from './components/News';
import { Star, Moon, Sun, DollarSign, RefreshCw, Bell } from 'lucide-react';
import './App.css';

function App() {
  const [cryptos, setCryptos] = useState([]);
  const [filteredCryptos, setFilteredCryptos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [currency, setCurrency] = useState('usd');
  const [selectedCrypto, setSelectedCrypto] = useState(null);
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [portfolio, setPortfolio] = useState(() => {
    const saved = localStorage.getItem('portfolio');
    return saved ? JSON.parse(saved) : [];
  });
  const [priceAlerts, setPriceAlerts] = useState(() => {
    const saved = localStorage.getItem('priceAlerts');
    return saved ? JSON.parse(saved) : [];
  });
  const [showFavorites, setShowFavorites] = useState(false);
  const [showPortfolio, setShowPortfolio] = useState(false);
  const [showNews, setShowNews] = useState(false);

  const currencySymbol = currency === 'usd' ? '$' : currency === 'eur' ? '€' : '£';

  useEffect(() => {
    fetchCryptoData();
    const interval = setInterval(fetchCryptoData, 60000);
    return () => clearInterval(interval);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('portfolio', JSON.stringify(portfolio));
  }, [portfolio]);

  useEffect(() => {
    localStorage.setItem('priceAlerts', JSON.stringify(priceAlerts));
  }, [priceAlerts]);

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [darkMode]);

  const fetchCryptoData = async () => {
    try {
      const response = await axios.get(
        `https://api.coingecko.com/api/v3/coins/markets`,
        {
          params: {
            vs_currency: currency,
            order: 'market_cap_desc',
            per_page: 100,
            page: 1,
            sparkline: false,
            price_change_percentage: '24h'
          }
        }
      );
      setCryptos(response.data);
      setFilteredCryptos(response.data);
      checkPriceAlerts(response.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch crypto data');
      setLoading(false);
    }
  };

  const checkPriceAlerts = (newPrices) => {
    priceAlerts.forEach(alert => {
      const crypto = newPrices.find(c => c.id === alert.cryptoId);
      if (crypto) {
        if (alert.type === 'above' && crypto.current_price >= alert.price) {
          toast.success(`${crypto.name} is above ${currencySymbol}${alert.price}!`);
        } else if (alert.type === 'below' && crypto.current_price <= alert.price) {
          toast.success(`${crypto.name} is below ${currencySymbol}${alert.price}!`);
        }
      }
    });
  };

  const addPriceAlert = (cryptoId, price, type) => {
    setPriceAlerts([...priceAlerts, { cryptoId, price, type }]);
    toast.success(`Alert set for ${cryptoId} at ${currencySymbol}${price}`);
  };

  const toggleFavorite = (cryptoId) => {
    if (favorites.includes(cryptoId)) {
      setFavorites(favorites.filter(id => id !== cryptoId));
      toast.success('Removed from favorites');
    } else {
      setFavorites([...favorites, cryptoId]);
      toast.success('Added to favorites');
    }
  };

  const addToPortfolio = (item) => {
    setPortfolio([...portfolio, item]);
    toast.success(`Added ${item.amount} ${item.symbol.toUpperCase()} to portfolio`);
  };

  const removeFromPortfolio = (index) => {
    setPortfolio(portfolio.filter((_, i) => i !== index));
    toast.success('Removed from portfolio');
  };

  useEffect(() => {
    const filtered = cryptos.filter(crypto =>
      crypto.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      crypto.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCryptos(filtered);
  }, [searchTerm, cryptos]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading cryptocurrency data...</p>
      </div>
    );
  }

  return (
    <div className={`App ${darkMode ? 'dark' : ''}`}>
      <Toaster position="top-right" />
      
      <div className="header">
        <h1>🚀 Ultimate Crypto Dashboard</h1>
        <p>Real-time prices, charts, portfolio, and news</p>
        
        <div className="controls">
          <div className="search-box">
            <input
              type="text"
              placeholder="🔍 Search cryptocurrency..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="action-buttons">
            <button onClick={() => setShowFavorites(!showFavorites)} className="action-btn">
              <Star size={18} /> Favorites
            </button>
            <button onClick={() => setShowPortfolio(!showPortfolio)} className="action-btn">
              <DollarSign size={18} /> Portfolio
            </button>
            <button onClick={() => setShowNews(!showNews)} className="action-btn">
              <Bell size={18} /> News
            </button>
            <button onClick={fetchCryptoData} className="action-btn">
              <RefreshCw size={18} /> Refresh
            </button>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="currency-select">
              <option value="usd">USD $</option>
              <option value="eur">EUR €</option>
              <option value="gbp">GBP £</option>
            </select>
            <button onClick={() => setDarkMode(!darkMode)} className="theme-toggle">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </div>

      {showFavorites && (
        <Favorites
          favorites={favorites}
          cryptos={cryptos}
          onRemoveFavorite={toggleFavorite}
          onSelectCrypto={setSelectedCrypto}
        />
      )}

      {showPortfolio && (
        <Portfolio
          cryptos={cryptos}
          portfolio={portfolio}
          onAddToPortfolio={addToPortfolio}
          onRemoveFromPortfolio={removeFromPortfolio}
        />
      )}

      {showNews && <News />}

      <div className="table-container">
        <table className="crypto-table">
          <thead>
            <tr>
              <th>⭐</th>
              <th>#</th>
              <th>Coin</th>
              <th>Price ({currency.toUpperCase()})</th>
              <th>24h Change</th>
              <th>Market Cap</th>
              <th>Volume</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCryptos.map((crypto, index) => (
              <tr key={crypto.id}>
                <td>
                  <button
                    onClick={() => toggleFavorite(crypto.id)}
                    className="favorite-star"
                  >
                    <Star size={18} fill={favorites.includes(crypto.id) ? '#FFD700' : 'none'} />
                  </button>
                </td>
                <td>{index + 1}</td>
                <td onClick={() => setSelectedCrypto(crypto)} style={{ cursor: 'pointer' }}>
                  <div className="crypto-name">
                    <img src={crypto.image} alt={crypto.name} className="crypto-icon" />
                    <div>
                      <strong>{crypto.name}</strong>
                      <span className="crypto-symbol">{crypto.symbol.toUpperCase()}</span>
                    </div>
                  </div>
                </td>
                <td>{currencySymbol}{crypto.current_price.toLocaleString()}</td>
                <td className={crypto.price_change_percentage_24h >= 0 ? 'positive' : 'negative'}>
                  {crypto.price_change_percentage_24h?.toFixed(2)}%
                </td>
                <td>{currencySymbol}{(crypto.market_cap / 1e9).toFixed(2)}B</td>
                <td>{currencySymbol}{(crypto.total_volume / 1e9).toFixed(2)}B</td>
                <td>
                  <button
                    onClick={() => {
                      const price = prompt('Enter price for alert:', crypto.current_price);
                      const type = prompt('Alert when price goes (above/below):', 'above');
                      if (price && type) {
                        addPriceAlert(crypto.id, parseFloat(price), type);
                      }
                    }}
                    className="alert-btn"
                  >
                    <Bell size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedCrypto && (
        <PriceChart
          crypto={selectedCrypto}
          onClose={() => setSelectedCrypto(null)}
        />
      )}
    </div>
  );
}

export default App;