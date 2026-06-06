import { Star } from 'lucide-react';

const Favorites = ({ favorites, cryptos, onRemoveFavorite, onSelectCrypto }) => {
  const favoriteCryptos = cryptos.filter(crypto => favorites.includes(crypto.id));

  if (favoriteCryptos.length === 0) {
    return (
      <div className="favorites-empty">
        <Star size={48} />
        <p>No favorite coins yet. Click the star icon on any coin to add it!</p>
      </div>
    );
  }

  return (
    <div className="favorites-section">
      <h3>⭐ Your Favorite Coins</h3>
      <div className="favorites-grid">
        {favoriteCryptos.map(crypto => (
          <div key={crypto.id} className="favorite-card" onClick={() => onSelectCrypto(crypto)}>
            <img src={crypto.image} alt={crypto.name} className="favorite-icon" />
            <div className="favorite-info">
              <strong>{crypto.name}</strong>
              <span>{crypto.symbol.toUpperCase()}</span>
            </div>
            <div className="favorite-price">
              ${crypto.current_price.toLocaleString()}
            </div>
            <button
              className="remove-favorite"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveFavorite(crypto.id);
              }}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Favorites;