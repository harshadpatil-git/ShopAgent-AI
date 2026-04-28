import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import './Navbar.css'

function Navbar({ compareCount }) {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="navbar-brand">
          <span className="navbar-logo">🛒</span>
          <div>
            <div className="navbar-title">ShopAgent AI</div>
            <div className="navbar-subtitle">Smart Shopping Assistant</div>
          </div>
        </Link>

        <form className="navbar-search" onSubmit={handleSearch}>
          <span className="navbar-search-icon">🔍</span>
          <input
            type="text"
            className="navbar-search-input"
            placeholder="Search products, brands, categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="navbar-search"
          />
        </form>

        <div className="navbar-links">
          <Link
            to="/"
            className={`navbar-link ${location.pathname === '/' ? 'active' : ''}`}
            id="nav-home"
          >
            🏠 <span>Home</span>
          </Link>
          <Link
            to="/compare"
            className={`navbar-link ${location.pathname === '/compare' ? 'active' : ''}`}
            id="nav-compare"
          >
            ⚖️ <span>Compare</span>
            {compareCount > 0 && (
              <span className="compare-badge">{compareCount}</span>
            )}
          </Link>
          <Link
            to="/agent"
            className={`navbar-link ${location.pathname === '/agent' ? 'active' : ''}`}
            id="nav-agent"
          >
            🤖 <span>AI Agent</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar
