import { Link } from 'react-router-dom'
import './ComparePage.css'

function ComparePage({ compareList, removeFromCompare, clearCompare }) {
  const formatPrice = (price) => {
    if (!price) return '—';
    return `₹${price.toLocaleString('en-IN')}`;
  };

  // Calculate best values
  const prices = compareList.map(p => p.selling_price).filter(p => p > 0);
  const ratings = compareList.map(p => p.product_rating).filter(r => r > 0);
  const discounts = compareList.map(p => p.discount_percent).filter(d => d > 0);

  const lowestPrice = Math.min(...prices);
  const highestRating = Math.max(...ratings);
  const highestDiscount = Math.max(...discounts);

  if (compareList.length === 0) {
    return (
      <div className="compare-page">
        <div className="container">
          <div className="compare-empty">
            <div className="compare-empty-icon">⚖️</div>
            <h2>No Products to Compare</h2>
            <p>Add products to your comparison list from the search results or product pages.</p>
            <Link to="/search?q=" className="btn btn-primary btn-lg">
              🔍 Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="compare-page">
      <div className="container">
        <div className="compare-header">
          <h1>⚖️ Compare <span className="gradient-text">Products</span></h1>
          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <span className="badge badge-accent">{compareList.length} products</span>
            <button className="btn btn-ghost btn-sm" onClick={clearCompare}>
              🗑️ Clear All
            </button>
          </div>
        </div>

        <div className="compare-table-wrapper">
          <table className="compare-table">
            <tbody>
              {/* Image Row */}
              <tr>
                <th>Product</th>
                {compareList.map(product => (
                  <td key={product._id}>
                    <img
                      src={product.image_links}
                      alt={product.title}
                      className="compare-product-image"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/120x120?text=No+Image';
                      }}
                    />
                  </td>
                ))}
              </tr>

              {/* Title Row */}
              <tr>
                <th>Name</th>
                {compareList.map(product => (
                  <td key={product._id}>
                    <div className="compare-product-title">
                      <Link to={`/product/${product._id}`}>{product.title}</Link>
                    </div>
                  </td>
                ))}
              </tr>

              {/* Price Row */}
              <tr>
                <th>Selling Price</th>
                {compareList.map(product => (
                  <td
                    key={product._id}
                    className={product.selling_price === lowestPrice ? 'compare-best' : ''}
                  >
                    <strong style={{ fontSize: 'var(--font-size-lg)' }}>
                      {formatPrice(product.selling_price)}
                    </strong>
                    {product.selling_price === lowestPrice && (
                      <span className="compare-best-badge">💰 Best Price</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* MRP Row */}
              <tr>
                <th>MRP</th>
                {compareList.map(product => (
                  <td key={product._id} style={{ color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                    {formatPrice(product.mrp)}
                  </td>
                ))}
              </tr>

              {/* Discount Row */}
              <tr>
                <th>Discount</th>
                {compareList.map(product => (
                  <td
                    key={product._id}
                    className={product.discount_percent === highestDiscount && highestDiscount > 0 ? 'compare-best' : ''}
                  >
                    <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                      {product.discount_percent > 0 ? `${product.discount_percent}% OFF` : '—'}
                    </span>
                    {product.discount_percent === highestDiscount && highestDiscount > 0 && (
                      <span className="compare-best-badge">🏷️ Best Discount</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Rating Row */}
              <tr>
                <th>Rating</th>
                {compareList.map(product => (
                  <td
                    key={product._id}
                    className={product.product_rating === highestRating && highestRating > 0 ? 'compare-best' : ''}
                  >
                    <span style={{ color: 'var(--warning)', fontWeight: 700 }}>
                      ★ {product.product_rating || '—'}/5
                    </span>
                    {product.product_rating === highestRating && highestRating > 0 && (
                      <span className="compare-best-badge">⭐ Best Rated</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Category */}
              <tr>
                <th>Category</th>
                {compareList.map(product => (
                  <td key={product._id} style={{ color: 'var(--text-secondary)' }}>
                    {product.category_2} › {product.category_3}
                  </td>
                ))}
              </tr>

              {/* Seller */}
              <tr>
                <th>Seller</th>
                {compareList.map(product => (
                  <td key={product._id}>
                    {product.seller_name || '—'}
                    {product.seller_rating > 0 && (
                      <span style={{ color: 'var(--text-muted)', marginLeft: '6px' }}>
                        ({product.seller_rating}★)
                      </span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Actions */}
              <tr>
                <th>Actions</th>
                {compareList.map(product => (
                  <td key={product._id}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <Link to={`/product/${product._id}`} className="btn btn-primary btn-sm">
                        View Details
                      </Link>
                      <button
                        className="compare-remove-btn"
                        onClick={() => removeFromCompare(product._id)}
                      >
                        ✕ Remove
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ComparePage
