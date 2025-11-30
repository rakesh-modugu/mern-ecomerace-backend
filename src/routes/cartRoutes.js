const router = require("express").Router();
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const jwt = require("jsonwebtoken");

router.post("/add", async (req, res) => {
  try {
    const { productId, size, quantity } = req.body;
    let userId;
    
    const token = req.header("Authorization");
    if (token) {
      try {
        const verified = jwt.verify(token.replace("Bearer ", ""), process.env.JWT_SECRET);
        userId = verified.userId;
      } catch (e) {}
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    let cart;
    if (userId) {
      cart = await Cart.findOne({ userId });
      if (!cart) cart = new Cart({ userId, items: [] });
    } else {
      return res.status(400).json({ message: "Please login to add items" });
    }

    const itemIndex = cart.items.findIndex(p => p.productId == productId && p.size == size);
    
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({
        productId,
        size,
        quantity,
        price: product.price
      });
    }

    await cart.save();
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    let userId;
    const token = req.header("Authorization");
    if (token) {
      try {
        const verified = jwt.verify(token.replace("Bearer ", ""), process.env.JWT_SECRET);
        userId = verified.userId;
      } catch (e) {}
    }

    if (!userId) return res.json({ items: [] });

    const cart = await Cart.findOne({ userId }).populate("items.productId");
    res.json(cart || { items: [] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/remove", async (req, res) => {
  try {
    const { cartId, itemId } = req.body;
    await Cart.updateOne(
      { _id: cartId },
      { $pull: { items: { _id: itemId } } }
    );
    res.json({ message: "Item removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;