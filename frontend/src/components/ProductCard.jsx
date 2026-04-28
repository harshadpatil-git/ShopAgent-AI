import { Link } from 'react-router-dom'
import './ProductCard.css'

function ProductCard({ product, addToCompare, isInCompare, index = 0 }) {
  const formatPrice = (price) => {
    if (!price) return '—';
    return `₹${price.toLocaleString('en-IN')}`;
  };

  return (
    <div
      className="product-card"
      style={{ animationDelay: `${index * 0.05}s` }}
      id={`product-card-${product._id}`}
    >
      <div className="product-card-image">
        {product.discount_percent > 0 && (
          <span className="product-card-discount">
            {product.discount_percent}% OFF
          </span>
        )}
        <img
          src={product.image_links}
          alt={product.title}
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/200x200?text=No+Image';
          }}
        />
      </div>

      <div className="product-card-body">
        <span className="product-card-category">
          {product.category_3 || product.category_2}
        </span>

        <h3 className="product-card-title">
          <Link to={`/product/${product._id}`}>
            {product.title}
          </Link>
        </h3>

        <div className="product-card-pricing">
          <span className="product-card-price">{formatPrice(product.selling_price)}</span>
          {product.mrp > 0 && product.mrp !== product.selling_price && (
            <span className="product-card-mrp">{formatPrice(product.mrp)}</span>
          )}
        </div>

        {product.product_rating > 0 && (
          <div className="product-card-rating">
            <span className="rating-star">★</span>
            <span className="rating-value">{product.product_rating}</span>
            <span style={{ color: 'var(--text-muted)' }}>/5</span>
          </div>
        )}

        {product.seller_name && (
          <span className="product-card-seller">
            by {product.seller_name}
            {product.seller_rating > 0 && ` (${product.seller_rating}★)`}
          </span>
        )}

        <div className="product-card-actions">
          <Link to={`/product/${product._id}`} className="btn btn-primary btn-sm">
            View Details
          </Link>
          {addToCompare && (
            <button
              className={`btn btn-ghost btn-sm ${isInCompare ? 'btn-compare-active' : ''}`}
              onClick={() => addToCompare(product)}
              disabled={isInCompare}
            >
              {isInCompare ? '✓ Added' : '⚖️ Compare'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductCard
