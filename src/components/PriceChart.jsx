import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { X, TrendingUp, TrendingDown } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const PriceChart = ({ crypto, onClose }) => {
  const [chartData, setChartData] = useState(null);
  const [timeframe, setTimeframe] = useState('7');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChartData();
  }, [crypto, timeframe]);

  const fetchChartData = async () => {
    setLoading(true);
    try {
      const days = timeframe === '1' ? 1 : timeframe === '7' ? 7 : timeframe === '30' ? 30 : 365;
      const response = await axios.get(
        `https://api.coingecko.com/api/v3/coins/${crypto.id}/market_chart`,
        {
          params: {
            vs_currency: 'usd',
            days: days
          }
        }
      );

      const prices = response.data.prices;
      const labels = prices.map(price => {
        const date = new Date(price[0]);
        if (days === 1) return date.toLocaleTimeString();
        return date.toLocaleDateString();
      });

      const data = prices.map(price => price[1]);

      setChartData({
        labels: labels,
        datasets: [
          {
            label: `${crypto.name} Price (USD)`,
            data: data,
            borderColor: 'rgb(102, 126, 234)',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 6,
            fill: true,
            tension: 0.4
          }
        ]
      });
    } catch (error) {
      console.error('Error fetching chart:', error);
    } finally {
      setLoading(false);
    }
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            return `$${context.parsed.y.toLocaleString()}`;
          }
        }
      }
    },
    scales: {
      y: {
        ticks: {
          callback: (value) => '$' + value.toLocaleString()
        }
      }
    }
  };

  const priceChange = chartData?.datasets[0]?.data[chartData.datasets[0].data.length - 1] - chartData?.datasets[0]?.data[0];
  const priceChangePercent = (priceChange / chartData?.datasets[0]?.data[0]) * 100;

  return (
    <div className="chart-modal-overlay" onClick={onClose}>
      <div className="chart-modal" onClick={(e) => e.stopPropagation()}>
        <div className="chart-modal-header">
          <div className="chart-crypto-info">
            <img src={crypto.image} alt={crypto.name} className="chart-crypto-icon" />
            <div>
              <h2>{crypto.name}</h2>
              <p>{crypto.symbol.toUpperCase()}</p>
            </div>
          </div>
          <div className="chart-price-info">
            <div className="current-price">${crypto.current_price.toLocaleString()}</div>
            <div className={priceChangePercent >= 0 ? 'positive' : 'negative'}>
              {priceChangePercent >= 0 ? '▲' : '▼'} {Math.abs(priceChangePercent).toFixed(2)}%
            </div>
          </div>
          <button className="close-chart-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="timeframe-buttons">
          {['1', '7', '30', '365'].map(tf => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`timeframe-btn ${timeframe === tf ? 'active' : ''}`}
            >
              {tf === '1' ? '24H' : tf === '7' ? '7D' : tf === '30' ? '30D' : '1Y'}
            </button>
          ))}
        </div>

        <div className="chart-container-modal">
          {loading ? (
            <div className="chart-loading">Loading chart data...</div>
          ) : (
            chartData && <Line data={chartData} options={options} />
          )}
        </div>
      </div>
    </div>
  );
};

export default PriceChart;