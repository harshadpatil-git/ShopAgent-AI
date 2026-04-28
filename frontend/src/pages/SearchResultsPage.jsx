import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import axios from 'axios'
import ProductCard from '../components/ProductCard'
import './SearchResultsPage.css'

const API = 'http://localhost:5000/api';

function SearchResultsPage({ addToCompare, compareList }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [categories, setCategories] = useState([]);

  // Filter states
  const query = searchParams.get('q') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const sort = searchParams.get('sort') || 'relevance';
  const category_1 = searchParams.get('category_1') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const budget = searchParams.get('budget') || '';

  const [localMinPrice, setLocalMinPrice] = useState(minPrice);
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice || budget);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [query, page, sort, category_1, minPrice, maxPrice, minRating, budget]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url;
      const params = { page, limit: 20, sort };

      if (query) {
        url = `${API}/products/search`;
        params.q = query;
        if (budget) params.budget = budget;
        if (minRating) params.minRating = minRating;
      } else {
        url = `${API}/products`;
        if (category_1) params.category_1 = category_1;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice || budget) params.maxPrice = maxPrice || budget;
        if (minRating) params.minRating = minRating;
      }

      const res = await axios.get(url, { params });
      setProducts(res.data.products);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error('Search failed:', err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API}/products/categories`);
      setCategories(res.data);
    } catch (err) {
      console.error('Categories failed:', err);
    }
  };

  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const applyPriceFilter = () => {
    const newParams = new URLSearchParams(searchParams);
    if (localMinPrice) newParams.set('minPrice', localMinPrice);
    else newParams.delete('minPrice');
    if (localMaxPrice) newParams.set('maxPrice', localMaxPrice);
    else newParams.delete('maxPrice');
    newParams.delete('budget');
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const goToPage = (p) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', p.toString());
    setSearchParams(newParams);
    window.scrollTo(0, 0);
  };

  const ratingOptions = [4, 3, 2, 1];

  return (
    <div className="search-page">
      <div className="container">
        <div className="search-layout">
          {/* Header */}
          <div className="search-header">
            <div>
              <h1>
                {query ? <>Results for <span>"{query}"</span></> : category_1 || 'All Products'}
              </h1>
              <p className="search-meta">{total.toLocaleString()} products found</p>
            </div>
            <div className="search-sort">
              <label>Sort by:</label>
              <select
                value={sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                id="sort-select"
              >
                <option value="relevance">Relevance</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating_desc">Highest Rating</option>
                <option value="discount_desc">Biggest Discount</option>
              </select>
            </div>
          </div>

          {/* Sidebar Filters */}
          <aside className="filter-sidebar">
            {/* Category Filter */}
            <div className="filter-section">
              <div className="filter-title">📂 Category</div>
              <div
                className={`filter-option ${!category_1 ? 'active' : ''}`}
                onClick={() => updateFilter('category_1', '')}
              >
                All Categories
              </div>
              {categories.map(cat => (
                <div
                  key={cat.name}
                  className={`filter-option ${category_1 === cat.name ? 'active' : ''}`}
                  onClick={() => updateFilter('category_1', cat.name)}
                >
                  {cat.name} ({cat.count})
                </div>
              ))}
            </div>

            {/* Price Filter */}
            <div className="filter-section">
              <div className="filter-title">💰 Price Range</div>
              <div className="filter-range">
                <input
                  type="number"
                  placeholder="Min ₹"
                  value={localMinPrice}
                  onChange={(e) => setLocalMinPrice(e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Max ₹"
                  value={localMaxPrice}
                  onChange={(e) => setLocalMaxPrice(e.target.value)}
                />
              </div>
              <button
                className="btn btn-primary btn-sm filter-apply-btn"
                onClick={applyPriceFilter}
              >
                Apply Price
              </button>
            </div>

            {/* Rating Filter */}
            <div className="filter-section">
              <div className="filter-title">⭐ Rating</div>
              <div
                className={`filter-option ${!minRating ? 'active' : ''}`}
                onClick={() => updateFilter('minRating', '')}
              >
                All Ratings
              </div>
              {ratingOptions.map(r => (
                <div
                  key={r}
                  className={`filter-option ${minRating === r.toString() ? 'active' : ''}`}
                  onClick={() => updateFilter('minRating', r.toString())}
                >
                  {'★'.repeat(r)}{'☆'.repeat(5 - r)} {r}+ & above
                </div>
              ))}
            </div>
          </aside>

          {/* Products Grid */}
          <div>
            {loading ? (
              <div className="loading-container">
                <div className="spinner"></div>
                <p>Searching products...</p>
              </div>
            ) : products.length > 0 ? (
              <>
                <div className="products-grid">
                  {products.map((product, i) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      addToCompare={addToCompare}
                      isInCompare={compareList.some(p => p._id === product._id)}
                      index={i}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      className="pagination-btn"
                      onClick={() => goToPage(page - 1)}
                      disabled={page <= 1}
                    >
                      ← Prev
                    </button>
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      let p;
                      if (totalPages <= 7) {
                        p = i + 1;
                      } else if (page <= 4) {
                        p = i + 1;
                      } else if (page >= totalPages - 3) {
                        p = totalPages - 6 + i;
                      } else {
                        p = page - 3 + i;
                      }
                      return (
                        <button
                          key={p}
                          className={`pagination-btn ${page === p ? 'active' : ''}`}
                          onClick={() => goToPage(p)}
                        >
                          {p}
                        </button>
                      );
                    })}
                    <button
                      className="pagination-btn"
                      onClick={() => goToPage(page + 1)}
                      disabled={page >= totalPages}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="no-results">
                <h3>🔍 No products found</h3>
                <p>Try adjusting your search query or filters</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SearchResultsPage
