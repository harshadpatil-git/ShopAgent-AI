# ShopAgent AI — Smart Shopping Assistant 🛒🤖

An AI-powered smart shopping assistant that helps users search, compare, and find the best deals across 12,000+ products. Built as a full-stack MERN application with an AI recommendation engine.

## 🎯 Features

| Feature | Description |
|---------|-------------|
| **Product Search** | Search across 12,000+ products with real-time filtering |
| **Smart Filters** | Filter by category, price range, and rating |
| **Product Comparison** | Side-by-side comparison of up to 4 products |
| **AI Agent** | Conversational AI assistant for product recommendations |
| **Best Deal Detection** | Highlights best price, rating, and discount |
| **Category Browsing** | 6 major categories, 77 sub-categories, 300+ sub-sub-categories |

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| AI Agent | Google Gemini API (with fallback) |
| Styling | Vanilla CSS (dark mode, glassmorphism) |

## 📁 Project Structure

```
ShopAgent/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── productController.js   # Product CRUD & search
│   │   └── agentController.js     # AI recommendation engine
│   ├── models/
│   │   └── Product.js         # Mongoose schema
│   ├── routes/
│   │   ├── products.js        # Product API routes
│   │   └── agent.js           # AI agent routes
│   ├── scripts/
│   │   └── seed.js            # Dataset import script
│   ├── server.js              # Express server
│   ├── .env                   # Environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx     # Navigation bar
│   │   │   ├── Footer.jsx     # Footer
│   │   │   └── ProductCard.jsx # Product card component
│   │   ├── pages/
│   │   │   ├── HomePage.jsx       # Landing page
│   │   │   ├── SearchResultsPage.jsx  # Search & filter
│   │   │   ├── ProductDetailPage.jsx  # Product details
│   │   │   ├── ComparePage.jsx    # Side-by-side comparison
│   │   │   └── AgentPage.jsx      # AI chat interface
│   │   ├── App.jsx            # Main app with routing
│   │   ├── main.jsx           # Entry point
│   │   └── index.css          # Design system
│   └── index.html
├── dataset.csv.xls            # Product dataset (12,000+ items)
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally on port 27017)

### 1. Clone & Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/shopagent
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
```

> **Note:** The AI agent works without a Gemini API key using fallback rule-based recommendations. For full AI capabilities, get a free key from [Google AI Studio](https://aistudio.google.com/).

### 3. Seed the Database

```bash
cd backend
npm run seed
```

This imports 12,000+ products from the CSV dataset into MongoDB.

### 4. Start the Application

```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Get products (paginated, filtered) |
| GET | `/api/products/search?q=...` | Search products |
| GET | `/api/products/:id` | Get single product |
| GET | `/api/products/compare?ids=...` | Compare products |
| GET | `/api/products/categories` | Get category tree |
| POST | `/api/agent/recommend` | AI recommendation |

### Search Parameters
- `q` — Search query
- `budget` — Maximum price
- `category_1` — Main category filter
- `minPrice` / `maxPrice` — Price range
- `minRating` — Minimum rating filter
- `sort` — `price_asc`, `price_desc`, `rating_desc`, `discount_desc`
- `page` / `limit` — Pagination

## 🤖 AI Agent

The AI Agent accepts natural language queries and returns personalized recommendations:

```
"Best cricket bat under ₹500"
"Top rated badminton racket"
"Cheap cycling accessories"
```

**Workflow:**
1. Parses user query → extracts budget, category, keywords
2. Searches MongoDB → finds matching products
3. Sends to Gemini AI → gets intelligent recommendation
4. Returns top products with comparison summary

## 📊 Dataset

The dataset contains **12,000+ products** sourced from e-commerce platforms:

| Field | Description |
|-------|-------------|
| category_1/2/3 | Hierarchical categories |
| title | Product name |
| product_rating | Rating (0-5) |
| selling_price | Current price |
| mrp | Maximum retail price |
| seller_name | Seller info |
| seller_rating | Seller rating |
| description | Product description |
| highlights | Key features |
| image_links | Product images |

## 👥 Team

**Group 5 — Data Science Project**

---

Built with ❤️ using React, Node.js, MongoDB, and AI
