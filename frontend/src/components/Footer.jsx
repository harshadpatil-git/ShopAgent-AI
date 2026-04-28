import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="footer-brand-title">🛒 ShopAgent AI</div>
            <p className="footer-brand-desc">
              Your AI-powered smart shopping assistant. Compare prices, find best deals,
              and get personalized recommendations across 12,000+ products.
            </p>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">Features</h4>
            <ul className="footer-links">
              <li><Link to="/search?q=">Product Search</Link></li>
              <li><Link to="/compare">Compare Products</Link></li>
              <li><Link to="/agent">AI Recommendations</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">Categories</h4>
            <ul className="footer-links">
              <li><Link to="/search?category_1=Electronics">Electronics</Link></li>
              <li><Link to="/search?category_1=Sports, Books and More">Sports</Link></li>
              <li><Link to="/search?category_1=Men's wear">Men's Wear</Link></li>
              <li><Link to="/search?category_1=Women's wear">Women's Wear</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">Project</h4>
            <ul className="footer-links">
              <li><a href="#">About ShopAgent</a></li>
              <li><a href="#">Tech Stack</a></li>
              <li><a href="#">GitHub</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 ShopAgent AI — Group 5 DS Project</span>
          <span>Built with React + Node.js + MongoDB + AI</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer
