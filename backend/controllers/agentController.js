const Product = require('../models/Product');
const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * AI Agent Recommendation
 * POST /api/agent/recommend
 * Body: { query: "Best cricket bat under 500", budget: 500, category: "Sports" }
 */
exports.recommend = async (req, res) => {
  try {
    const { query, budget, category } = req.body;

    if (!query) {
      return res.status(400).json({ message: 'Query is required' });
    }

    // Step 1: Parse user intent and fetch matching products
    const filter = {};
    const stopWords = ['best', 'top', 'good', 'nice', 'great', 'cheap', 'expensive', 'under', 'below', 'above', 'within', 'budget', 'rated', 'quality', 'find', 'show', 'get', 'want', 'need', 'looking', 'for', 'the', 'and', 'with'];
    const searchTerms = query.split(/\s+/)
      .map(t => t.replace(/[₹,]/g, ''))
      .filter(t => t.length > 2 && !stopWords.includes(t.toLowerCase()) && isNaN(t));

    if (searchTerms.length > 0) {
      filter.$and = searchTerms.map(term => ({
        $or: [
          { title: { $regex: term, $options: 'i' } },
          { category_2: { $regex: term, $options: 'i' } },
          { category_3: { $regex: term, $options: 'i' } }
        ]
      }));
    }

    if (budget) {
      filter.selling_price = { $gt: 0, $lte: parseFloat(budget) };
    }

    if (category) {
      filter.category_1 = { $regex: category, $options: 'i' };
    }

    // Fetch top products sorted by rating
    const products = await Product.find(filter)
      .sort({ product_rating: -1, discount_percent: -1 })
      .limit(15)
      .select('title selling_price mrp product_rating discount_percent seller_name seller_rating highlights category_1 category_2 category_3 image_links');

    if (products.length === 0) {
      return res.json({
        message: "I couldn't find any products matching your criteria. Try broadening your search or adjusting your budget.",
        products: [],
        recommendation: null
      });
    }

    // Step 2: Build product summary for AI
    const productSummary = products.slice(0, 10).map((p, i) => (
      `${i + 1}. ${p.title}\n   Price: ₹${p.selling_price} (MRP: ₹${p.mrp}, ${p.discount_percent}% off)\n   Rating: ${p.product_rating}/5 | Seller: ${p.seller_name} (${p.seller_rating}/5)\n   ${p.highlights ? 'Highlights: ' + p.highlights.substring(0, 150) : ''}`
    )).join('\n\n');

    // Step 3: Get AI recommendation
    let aiRecommendation = '';

    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'YOUR_GEMINI_API_KEY_HERE') {
      try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `You are ShopAgent AI, a smart shopping assistant. A user asked: "${query}"${budget ? ` with a budget of ₹${budget}` : ''}.

Here are the matching products found:

${productSummary}

Based on these products, provide:
1. Your TOP 3 recommendations with brief reasons (value for money, best rated, best discount)
2. A short comparison summary (2-3 lines)
3. Your final pick and why

Keep the response concise, friendly, and helpful. Use emojis sparingly. Format with clear sections.`;

        const result = await model.generateContent(prompt);
        aiRecommendation = result.response.text();
      } catch (aiError) {
        console.error('Gemini API Error:', aiError.message);
        aiRecommendation = generateFallbackRecommendation(products, query, budget);
      }
    } else {
      // Fallback: rule-based recommendation without AI
      aiRecommendation = generateFallbackRecommendation(products, query, budget);
    }

    res.json({
      message: aiRecommendation,
      products: products.slice(0, 5),
      query,
      budget: budget || null,
      totalFound: products.length
    });

  } catch (error) {
    console.error('Agent Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

/**
 * Fallback rule-based recommendation when Gemini API is not available
 */
function generateFallbackRecommendation(products, query, budget) {
  const top = products.slice(0, 5);
  const bestRated = top.reduce((a, b) => a.product_rating > b.product_rating ? a : b);
  const cheapest = top.reduce((a, b) => a.selling_price < b.selling_price ? a : b);
  const bestDiscount = top.reduce((a, b) => a.discount_percent > b.discount_percent ? a : b);

  let rec = `🛒 **ShopAgent AI Recommendations for "${query}"**${budget ? ` (Budget: ₹${budget})` : ''}\n\n`;
  rec += `I found ${products.length} products matching your search. Here are my top picks:\n\n`;

  rec += `⭐ **Best Rated**: ${bestRated.title}\n`;
  rec += `   Price: ₹${bestRated.selling_price} | Rating: ${bestRated.product_rating}/5\n\n`;

  rec += `💰 **Best Price**: ${cheapest.title}\n`;
  rec += `   Price: ₹${cheapest.selling_price} | Rating: ${cheapest.product_rating}/5\n\n`;

  if (bestDiscount.discount_percent > 0) {
    rec += `🏷️ **Best Discount**: ${bestDiscount.title}\n`;
    rec += `   Price: ₹${bestDiscount.selling_price} (${bestDiscount.discount_percent}% off) | Rating: ${bestDiscount.product_rating}/5\n\n`;
  }

  rec += `\n🎯 **My Pick**: I'd recommend **${bestRated.title}** — it has the highest rating of ${bestRated.product_rating}/5 at ₹${bestRated.selling_price}, making it the best overall choice!`;

  return rec;
}
