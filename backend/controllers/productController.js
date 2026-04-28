const Product = require('../models/Product');

/**
 * Get all products with pagination, filtering, sorting
 * GET /api/products?page=1&limit=20&category_1=...&category_2=...&category_3=...&minPrice=...&maxPrice=...&minRating=...&sort=price_asc
 */
exports.getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category_1,
      category_2,
      category_3,
      minPrice,
      maxPrice,
      minRating,
      sort = 'relevance'
    } = req.query;

    const filter = {};

    if (category_1) filter.category_1 = category_1;
    if (category_2) filter.category_2 = category_2;
    if (category_3) filter.category_3 = category_3;

    if (minPrice || maxPrice) {
      filter.selling_price = {};
      if (minPrice) filter.selling_price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.selling_price.$lte = parseFloat(maxPrice);
    }

    if (minRating) {
      filter.product_rating = { $gte: parseFloat(minRating) };
    }

    // Sort options
    let sortOption = {};
    switch (sort) {
      case 'price_asc': sortOption = { selling_price: 1 }; break;
      case 'price_desc': sortOption = { selling_price: -1 }; break;
      case 'rating_desc': sortOption = { product_rating: -1 }; break;
      case 'discount_desc': sortOption = { discount_percent: -1 }; break;
      default: sortOption = { product_rating: -1 };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-description -highlights');

    res.json({
      products,
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

/**
 * Search products by query with filters
 * GET /api/products/search?q=cricket bat&budget=500&category=Sports
 */
exports.searchProducts = async (req, res) => {
  try {
    const {
      q,
      budget,
      category,
      page = 1,
      limit = 20,
      sort = 'relevance',
      minRating
    } = req.query;

    if (!q) {
      return res.status(400).json({ message: 'Search query (q) is required' });
    }

    const filter = {};

    // Text search using regex for partial matching
    const searchTerms = q.split(/\s+/).filter(Boolean);
    filter.$and = searchTerms.map(term => ({
      $or: [
        { title: { $regex: term, $options: 'i' } },
        { category_2: { $regex: term, $options: 'i' } },
        { category_3: { $regex: term, $options: 'i' } }
      ]
    }));

    if (budget) {
      filter.selling_price = { $lte: parseFloat(budget) };
    }

    if (category) {
      filter.category_1 = { $regex: category, $options: 'i' };
    }

    if (minRating) {
      filter.product_rating = { $gte: parseFloat(minRating) };
    }

    let sortOption = {};
    switch (sort) {
      case 'price_asc': sortOption = { selling_price: 1 }; break;
      case 'price_desc': sortOption = { selling_price: -1 }; break;
      case 'rating_desc': sortOption = { product_rating: -1 }; break;
      case 'discount_desc': sortOption = { discount_percent: -1 }; break;
      default: sortOption = { product_rating: -1 };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      products,
      query: q,
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

/**
 * Get single product by ID
 * GET /api/products/:id
 */
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Find similar products in same category
    const similar = await Product.find({
      category_3: product.category_3,
      _id: { $ne: product._id }
    })
      .sort({ product_rating: -1 })
      .limit(6)
      .select('-description -highlights');

    res.json({ product, similar });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

/**
 * Compare multiple products
 * GET /api/products/compare?ids=id1,id2,id3
 */
exports.compareProducts = async (req, res) => {
  try {
    const { ids } = req.query;
    if (!ids) {
      return res.status(400).json({ message: 'Product IDs required (ids=id1,id2,id3)' });
    }

    const idArray = ids.split(',').slice(0, 4); // Max 4 products
    const products = await Product.find({ _id: { $in: idArray } });

    if (products.length === 0) {
      return res.status(404).json({ message: 'No products found' });
    }

    // Calculate comparison stats
    const prices = products.map(p => p.selling_price);
    const ratings = products.map(p => p.product_rating);

    const comparison = {
      products,
      stats: {
        lowestPrice: Math.min(...prices),
        highestPrice: Math.max(...prices),
        avgPrice: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
        highestRating: Math.max(...ratings),
        bestValue: products.reduce((best, p) => {
          const score = (p.product_rating / 5) * 0.6 + (1 - p.selling_price / Math.max(...prices)) * 0.4;
          const bestScore = (best.product_rating / 5) * 0.6 + (1 - best.selling_price / Math.max(...prices)) * 0.4;
          return score > bestScore ? p : best;
        })
      }
    };

    res.json(comparison);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

/**
 * Get category tree structure
 * GET /api/categories
 */
exports.getCategories = async (req, res) => {
  try {
    const categories = await Product.aggregate([
      {
        $group: {
          _id: {
            category_1: '$category_1',
            category_2: '$category_2'
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.category_1',
          subcategories: {
            $push: {
              name: '$_id.category_2',
              count: '$count'
            }
          },
          totalCount: { $sum: '$count' }
        }
      },
      { $sort: { totalCount: -1 } }
    ]);

    const result = categories.map(cat => ({
      name: cat._id,
      count: cat.totalCount,
      subcategories: cat.subcategories.sort((a, b) => b.count - a.count)
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
