import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import './AgentPage.css'

const API = 'http://localhost:5000/api';

const SUGGESTIONS = [
  "Best cricket bat under ₹500",
  "Top rated badminton racket",
  "Best football for kids",
  "Cheap cycling accessories",
  "Best roller skates under ₹1000",
  "Best women's ethnic wear under ₹1000",
  "Top rated electronics",
  "Camping tent for 2 people"
];

function AgentPage() {
  const [messages, setMessages] = useState([
    {
      type: 'agent',
      text: "👋 Hi! I'm **ShopAgent AI**, your smart shopping assistant. Tell me what you're looking for — include your budget and preferences, and I'll find the best deals for you!\n\nFor example: \"Best cricket bat under ₹500\" or \"Top rated badminton racket\"",
      products: []
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const query = text || input.trim();
    if (!query || loading) return;

    // Add user message
    setMessages(prev => [...prev, { type: 'user', text: query, products: [] }]);
    setInput('');
    setLoading(true);

    try {
      // Parse budget from query
      const budgetMatch = query.match(/(?:under|below|within|budget)\s*₹?\s*([\d,]+)/i);
      const budget = budgetMatch ? parseInt(budgetMatch[1].replace(/,/g, '')) : null;

      const res = await axios.post(`${API}/agent/recommend`, {
        query,
        budget
      });

      setMessages(prev => [...prev, {
        type: 'agent',
        text: res.data.message,
        products: res.data.products || []
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        type: 'agent',
        text: "❌ Sorry, I encountered an error. Please try again or rephrase your query.",
        products: []
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const formatMessage = (text) => {
    if (!text) return '';
    // Simple markdown-like formatting
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
  };

  const formatPrice = (price) => {
    if (!price) return '—';
    return `₹${price.toLocaleString('en-IN')}`;
  };

  return (
    <div className="agent-page">
      <div className="container">
        <div className="agent-layout">
          <div className="agent-header">
            <h1>🤖 <span className="gradient-text">ShopAgent AI</span></h1>
            <p>Your AI-powered shopping assistant — ask anything about products!</p>
          </div>

          <div className="chat-container">
            {/* Messages */}
            <div className="chat-messages">
              {messages.map((msg, i) => (
                <div key={i} className={`chat-message ${msg.type}`}>
                  <div className="chat-avatar">
                    {msg.type === 'agent' ? '🤖' : '👤'}
                  </div>
                  <div className="chat-bubble">
                    <div dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }} />

                    {/* Product cards in agent messages */}
                    {msg.products && msg.products.length > 0 && (
                      <div className="chat-products">
                        {msg.products.map(product => (
                          <Link
                            key={product._id}
                            to={`/product/${product._id}`}
                            className="chat-product-card"
                          >
                            <img
                              src={product.image_links}
                              alt={product.title}
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/200x100?text=No+Image';
                              }}
                            />
                            <div className="chat-product-card-title">{product.title}</div>
                            <div className="chat-product-card-price">
                              {formatPrice(product.selling_price)}
                            </div>
                            <div className="chat-product-card-rating">
                              ★ {product.product_rating}/5
                              {product.discount_percent > 0 && (
                                <span style={{ color: 'var(--success)', marginLeft: '6px' }}>
                                  {product.discount_percent}% off
                                </span>
                              )}
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {loading && (
                <div className="chat-message agent">
                  <div className="chat-avatar">🤖</div>
                  <div className="chat-bubble">
                    <div className="typing-indicator">
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length <= 1 && (
              <div className="chat-suggestions">
                {SUGGESTIONS.map((s, i) => (
                  <button
                    key={i}
                    className="chat-suggestion"
                    onClick={() => sendMessage(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="chat-input-area">
              <form className="chat-input-form" onSubmit={handleSubmit}>
                <input
                  ref={inputRef}
                  type="text"
                  className="chat-input"
                  placeholder="Ask me anything... e.g., Best cricket bat under ₹500"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  id="agent-chat-input"
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading || !input.trim()}
                  id="agent-send-btn"
                >
                  {loading ? '⏳' : '🚀'} Send
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AgentPage
