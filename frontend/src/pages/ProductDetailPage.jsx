import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import ProductCard from '../components/ProductCard'
import './ProductDetailPage.css'

const API = 'http://localhost:5000/api';

function ProductDetailPage({ addToCompare, compareList }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/products/${id}`);
      setProduct(res.data.product);
      setSimilar(res.data.similar || []);
    } catch (err) {
      console.error('Failed to fetch product:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    if (!price) return '—';
    return `₹${price.toLocaleString('en-IN')}`;
  };

  if (loading) {
    return (
      <div className="loading-container" style={{ minHeight: '60vh' }}>
        <div className="spinner"></div>
        <p>Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="loading-container" style={{ minHeight: '60vh' }}>
        <h3>Product not found</h3>
        <Link to="/" className="btn btn-primary">Go Home</Link>
      </div>
    );
  }

  const isInCompare = compareList.some(p => p._id === product._id);

  return (
    <div className="product-detail-page">
      <div className="container">
        {/* Main Product */}
        <div className="product-detail">
          <div className="product-detail-image">
            {product.discount_percent > 0 && (
              <span className="product-detail-discount-badge">
                {product.discount_percent}% OFF
              </span>
            )}
            <img
              src={product.image_links}
              alt={product.title}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/400x400?text=No+Image';
              }}
            />
          </div>

          <div className="product-detail-info">
            <div className="product-detail-breadcrumb">
              <Link to="/">Home</Link> &gt;
              <Link to={`/search?category_1=${encodeURIComponent(product.category_1)}`}>
                {product.category_1}
              </Link> &gt;
              <span>{product.category_2}</span> &gt;
              <span>{product.category_3}</span>
            </div>

            <h1 className="product-detail-title">{product.title}</h1>

            <div className="product-detail-rating">
              {product.product_rating > 0 && (
                <span className="rating-badge">
                  ★ {product.product_rating}
                </span>
              )}
            </div>

            <div className="product-detail-pricing">
              <span className="price-large">{formatPrice(product.selling_price)}</span>
              {product.mrp > 0 && product.mrp !== product.selling_price && (
                <>
                  <span className="price-mrp">{formatPrice(product.mrp)}</span>
                  <span className="price-discount">
                    {product.discount_percent}% off
                  </span>
                </>
              )}
            </div>

            {product.seller_name && (
              <div className="product-detail-seller">
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-xs)' }}>
                    Sold by
                  </span>
                  <div className="seller-name">{product.seller_name}</div>
                </div>
                {product.seller_rating > 0 && (
                  <span className="seller-rating">★ {product.seller_rating}/5</span>
                )}
              </div>
            )}

            <div className="product-detail-actions">
              <button
                className={`btn ${isInCompare ? 'btn-secondary btn-compare-active' : 'btn-primary'} btn-lg`}
                onClick={() => addToCompare(product)}
                disabled={isInCompare}
                id="add-to-compare-btn"
              >
                {isInCompare ? '✓ Added to Compare' : '⚖️ Add to Compare'}
              </button>
              <Link to="/agent" className="btn btn-secondary btn-lg">
                🤖 Ask AI About This
              </Link>
            </div>
          </div>
        </div>

        {/* Description */}
        {product.description && (
          <div className="product-detail-description">
            <h3>📝 Description</h3>
            <p>{product.description}</p>
          </div>
        )}

        {/* Highlights */}
        {product.highlights && (
          <div className="product-detail-highlights">
            <h3>✨ Highlights</h3>
            <p>{product.highlights}</p>
          </div>
        )}

        {/* Similar Products */}
        {similar.length > 0 && (
          <div className="similar-section">
            <h2>Similar <span className="gradient-text">Products</span></h2>
            <div className="similar-grid">
              {similar.map((p, i) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  addToCompare={addToCompare}
                  isInCompare={compareList.some(c => c._id === p._id)}
                  index={i}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductDetailPage
