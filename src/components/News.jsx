import { useState, useEffect } from 'react';
import axios from 'axios';
import { ExternalLink } from 'lucide-react';

const News = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      // Using a free crypto news API
      const response = await axios.get(
        'https://min-api.cryptocompare.com/data/v2/news/?lang=EN'
      );
      setNews(response.data.Data.slice(0, 10));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching news:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="news-loading">Loading news...</div>;
  }

  return (
    <div className="news-section">
      <h3>📰 Latest Crypto News</h3>
      <div className="news-list">
        {news.map((article, index) => (
          <a
            key={index}
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="news-item"
          >
            {article.imageurl && (
              <img src={article.imageurl} alt={article.title} className="news-image" />
            )}
            <div className="news-content">
              <h4>{article.title}</h4>
              <p>{article.body.substring(0, 150)}...</p>
              <div className="news-meta">
                <span>{article.source}</span>
                <span>{new Date(article.published_on * 1000).toLocaleDateString()}</span>
              </div>
            </div>
            <ExternalLink size={20} className="news-link" />
          </a>
        ))}
      </div>
    </div>
  );
};

export default News;