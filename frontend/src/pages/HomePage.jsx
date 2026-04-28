import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import './HomePage.css'

const API = 'http://localhost:5000/api';

const CATEGORY_ICONS = {
  "Sports, Books and More": "🏏",
  "Women's wear": "👗",
  "Men's wear": "👔",
  "Bady and Kids": "👶",
  "Home and Furniture": "🏠",
  "Electronics": "📱"
};

const CATEGORY_DISPLAY_NAMES = {
  "Bady and Kids": "Baby and Kids"
};

function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [budget, setBudget] = useState('');
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API}/products/categories`);
      setCategories(res.data);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const params = new URLSearchParams({ q: searchQuery.trim() });
      if (budget) params.set('budget', budget);
      navigate(`/search?${params.toString()}`);
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <span className="hero-badge">🤖 AI-Powered Shopping Assistant</span>
            <h1>
              Find the <span className="gradient-text">Best Deals</span> with AI
            </h1>
            <p>
              Search, compare, and get intelligent recommendations across 12,000+ products.
              Our AI agent helps you make the smartest buying decisions.
            </p>

            <form className="hero-search-form" onSubmit={handleSearch} id="hero-search-form">
              <input
                type="text"
                className="hero-search-input"
                placeholder="What are you looking for? (e.g., cricket bat, laptop)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                id="hero-search-input"
              />
              <input
                type="number"
                className="hero-budget-input"
                placeholder="Budget ₹"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                id="hero-budget-input"
              />
              <button type="submit" className="btn btn-primary btn-lg" id="hero-search-btn">
                🔍 Search
              </button>
            </form>

            <div className="hero-stats">
              <div className="hero-stat">
                <div className="hero-stat-value">12,000+</div>
                <div className="hero-stat-label">Products</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">300+</div>
                <div className="hero-stat-label">Categories</div>
              </div>
              <div className="hero-stat">
                <div className="hero-stat-value">AI</div>
                <div className="hero-stat-label">Powered</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <div className="section-header">
            <h2>Browse <span className="gradient-text">Categories</span></h2>
            <p>Explore products across all major categories</p>
          </div>

          <div className="categories-grid">
            {categories.map((cat, i) => (
              <Link
                key={cat.name}
                to={`/search?category_1=${encodeURIComponent(cat.name)}`}
                className="category-card"
                style={{ animationDelay: `${i * 0.1}s` }}
                id={`category-${i}`}
              >
                <span className="category-icon">
                  {CATEGORY_ICONS[cat.name] || '📦'}
                </span>
                <div className="category-name">{CATEGORY_DISPLAY_NAMES[cat.name] || cat.name}</div>
                <div className="category-count">{cat.count.toLocaleString()} products</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>How <span className="gradient-text">ShopAgent AI</span> Works</h2>
            <p>Smart shopping in 4 simple steps</p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <span className="feature-icon">🔍</span>
              <h3 className="feature-title">1. Search Products</h3>
              <p className="feature-desc">
                Enter what you're looking for and your budget. Our system searches across 12,000+ products instantly.
              </p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">📊</span>
              <h3 className="feature-title">2. Compare Side-by-Side</h3>
              <p className="feature-desc">
                Add products to your comparison list and see them side-by-side with detailed specs and pricing.
              </p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">🤖</span>
              <h3 className="feature-title">3. AI Recommendation</h3>
              <p className="feature-desc">
                Our AI agent analyzes products by price, rating, and features to recommend the best option for you.
              </p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">🎯</span>
              <h3 className="feature-title">4. Smart Decision</h3>
              <p className="feature-desc">
                Get the best deal with confidence — backed by data-driven AI analysis and comparison.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage
