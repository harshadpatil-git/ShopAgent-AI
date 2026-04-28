const express = require('express');
const router = express.Router();
const { recommend } = require('../controllers/agentController');

// POST /api/agent/recommend - AI-powered product recommendation
router.post('/recommend', recommend);

module.exports = router;
