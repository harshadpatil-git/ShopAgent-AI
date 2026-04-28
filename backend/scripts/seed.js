const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const Product = require('../models/Product');
const connectDB = require('../config/db');

/**
 * Parse Indian Rupee price string to number
 * e.g., "₹1,615" → 1615, "₹152" → 152
 */
function parsePrice(priceStr) {
  if (!priceStr || typeof priceStr !== 'string') return 0;
  const cleaned = priceStr.replace(/[₹,\s]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

/**
 * Calculate discount percentage
 */
function calcDiscount(selling, mrp) {
  if (!mrp || mrp <= 0 || !selling || selling <= 0) return 0;
  const discount = ((mrp - selling) / mrp) * 100;
  return Math.round(discount);
}

async function seed() {
  await connectDB();

  // Clear existing products
  await Product.deleteMany({});
  console.log('🗑️  Cleared existing products');

  const products = [];
  const datasetPath = path.join(__dirname, '..', '..', 'dataset.csv.xls');

  return new Promise((resolve, reject) => {
    fs.createReadStream(datasetPath, { encoding: 'utf-8' })
      .pipe(csv())
      .on('data', (row) => {
        const sellingPrice = parsePrice(row.selling_price);
        const mrp = parsePrice(row.mrp);

        // Skip rows without title or selling price
        if (!row.title || !row.title.trim() || sellingPrice <= 0) return;

        products.push({
          category_1: (row.category_1 || '').trim(),
          category_2: (row.category_2 || '').trim(),
          category_3: (row.category_3 || '').trim(),
          title: (row.title || '').trim(),
          product_rating: parseFloat(row.product_rating) || 0,
          selling_price: sellingPrice,
          mrp: mrp,
          discount_percent: calcDiscount(sellingPrice, mrp),
          seller_name: (row.seller_name || '').trim(),
          seller_rating: parseFloat(row.seller_rating) || 0,
          description: (row.description || '').trim(),
          highlights: (row.highlights || '').trim(),
          image_links: (row.image_links || '').trim()
        });
      })
      .on('end', async () => {
        console.log(`📦 Parsed ${products.length} products from CSV`);

        // Batch insert in chunks of 1000
        const batchSize = 1000;
        for (let i = 0; i < products.length; i += batchSize) {
          const batch = products.slice(i, i + batchSize);
          await Product.insertMany(batch);
          console.log(`   ✓ Inserted batch ${Math.floor(i / batchSize) + 1} (${batch.length} products)`);
        }

        console.log(`\n✅ Successfully seeded ${products.length} products!`);

        // Print category summary
        const summary = await Product.aggregate([
          { $group: { _id: '$category_1', count: { $sum: 1 } } },
          { $sort: { count: -1 } }
        ]);
        console.log('\n📊 Category Summary:');
        summary.forEach(s => console.log(`   ${s._id}: ${s.count} products`));

        await mongoose.connection.close();
        console.log('\n🔌 Database connection closed.');
        resolve();
      })
      .on('error', (err) => {
        console.error('❌ Error reading CSV:', err);
        reject(err);
      });
  });
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
