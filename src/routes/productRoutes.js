const router = require("express").Router();
const Product = require("../models/Product");
const demoProducts = require("../data/demoProducts");

router.get("/seed", async (req, res) => {
  try {
    await Product.deleteMany({});
    await Product.insertMany(demoProducts);
    res.json({ message: "Products added" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice } = req.query;
    let query = {};

    if (category) query.category = category;
    if (search) query.name = { $regex: search, $options: "i" };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = minPrice;
      if (maxPrice) query.price.$lte = maxPrice;
    }

    const products = await Product.find(query);
    res.json({ products });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;