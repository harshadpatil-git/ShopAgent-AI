const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const productRoutes = require('./routes/products');
const agentRoutes = require('./routes/agent');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/products', productRoutes);
app.use('/api/agent', agentRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ShopAgent AI Backend is running!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 ShopAgent AI Backend running on http://localhost:${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api/products`);
  console.log(`🤖 Agent: http://localhost:${PORT}/api/agent/recommend`);
});
