const express = require("express");
const Product = require("../models/Product");
const demoProducts = require("../data/demoProducts");

const router = express.Router();

// Seed all products (for testing)
router.get("/seed", async (req, res) => {
  try {
    await Product.deleteMany();
    const result = await Product.insertMany(demoProducts);
    res.json({ message: "Products seeded", total: result.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET PRODUCTS with Search, Filter, Pagination
router.get("/", async (req, res) => {
  try {
    const { 
      search, 
      category, 
      size, 
      minPrice, 
      maxPrice, 
      page = 1, 
      limit = 10 
    } = req.query;

    const query = {};

    // 🔎 Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    // 🏷 Category filter (Men/Women/Kids)
    if (category) {
      query.category = category;
    }

    // 👕 Size filter (S/M/L/XL)
    if (size) {
      query.sizes = size;
    }

    // 💵 Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // 📄 Pagination
    const skipValue = (page - 1) * limit;

    const products = await Product.find(query)
      .skip(skipValue)
      .limit(Number(limit));

    const total = await Product.countDocuments(query);

    res.json({
      total,
      page: Number(page),
      limit: Number(limit),
      results: products.length,
      products
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
