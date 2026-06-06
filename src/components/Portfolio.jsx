import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

const Portfolio = ({ cryptos, portfolio, onAddToPortfolio, onRemoveFromPortfolio }) => {
  const [selectedCrypto, setSelectedCrypto] = useState('');
  const [amount, setAmount] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');

  const handleAdd = () => {
    if (selectedCrypto && amount && purchasePrice) {
      const crypto = cryptos.find(c => c.id === selectedCrypto);
      onAddToPortfolio({
        id: crypto.id,
        name: crypto.name,
        symbol: crypto.symbol,
        image: crypto.image,
        amount: parseFloat(amount),
        purchasePrice: parseFloat(purchasePrice),
        currentPrice: crypto.current_price
      });
      setSelectedCrypto('');
      setAmount('');
      setPurchasePrice('');
    }
  };

  const totalValue = portfolio.reduce((sum, item) => sum + (item.amount * item.currentPrice), 0);
  const totalInvestment = portfolio.reduce((sum, item) => sum + (item.amount * item.purchasePrice), 0);
  const totalProfit = totalValue - totalInvestment;
  const profitPercent = (totalProfit / totalInvestment) * 100;

  return (
    <div className="portfolio-section">
      <h3>💰 Portfolio Tracker</h3>
      
      <div className="portfolio-stats">
        <div className="portfolio-stat">
          <label>Total Value</label>
          <div className="value">${totalValue.toLocaleString()}</div>
        </div>
        <div className="portfolio-stat">
          <label>Total Investment</label>
          <div>${totalInvestment.toLocaleString()}</div>
        </div>
        <div className="portfolio-stat">
          <label>Profit/Loss</label>
          <div className={totalProfit >= 0 ? 'positive' : 'negative'}>
            ${totalProfit.toLocaleString()} ({profitPercent.toFixed(2)}%)
          </div>
        </div>
      </div>

      <div className="add-portfolio">
        <select value={selectedCrypto} onChange={(e) => setSelectedCrypto(e.target.value)}>
          <option value="">Select cryptocurrency</option>
          {cryptos.map(crypto => (
            <option key={crypto.id} value={crypto.id}>
              {crypto.name} ({crypto.symbol.toUpperCase()})
            </option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <input
          type="number"
          placeholder="Purchase price (USD)"
          value={purchasePrice}
          onChange={(e) => setPurchasePrice(e.target.value)}
        />
        <button onClick={handleAdd} className="add-btn">
          <Plus size={20} /> Add
        </button>
      </div>

      <div className="portfolio-list">
        {portfolio.map((item, index) => {
          const profit = (item.currentPrice - item.purchasePrice) * item.amount;
          return (
            <div key={index} className="portfolio-item">
              <img src={item.image} alt={item.name} className="portfolio-icon" />
              <div className="portfolio-details">
                <strong>{item.name}</strong>
                <span>{item.amount} {item.symbol.toUpperCase()}</span>
              </div>
              <div className="portfolio-prices">
                <div>${item.currentPrice.toLocaleString()}</div>
                <div className={profit >= 0 ? 'positive' : 'negative'}>
                  ${profit.toLocaleString()}
                </div>
              </div>
              <button onClick={() => onRemoveFromPortfolio(index)} className="remove-btn">
                <Trash2 size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Portfolio;