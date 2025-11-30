const express = require("express");
const Cart = require("../models/Cart");

const router = express.Router();

// ===========================
// ADD TO CART
// ===========================
router.post("/add", async (req, res) => {
  try {
    const { userId, guestId, productId, size } = req.body;

    if (!productId || !size)
      return res.status(400).json({ message: "productId & size required" });

    let cart;

    if (userId) {
      cart = await Cart.findOne({ userId });
      if (!cart) cart = await Cart.create({ userId, items: [] });
    } else if (guestId) {
      cart = await Cart.findOne({ guestId });
      if (!cart) cart = await Cart.create({ guestId, items: [] });
    } else {
      return res.status(400).json({ message: "userId or guestId required" });
    }

    // check existing item
    const existing = cart.items.find(
      (item) => item.productId == productId && item.size == size
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.items.push({ productId, size, quantity: 1 });
    }

    await cart.save();
    res.json({ message: "Added to cart", cart });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===========================
// UPDATE QUANTITY
// ===========================
router.put("/update", async (req, res) => {
  try {
    const { cartId, itemId, quantity } = req.body;

    if (!cartId || !itemId)
      return res.status(400).json({ message: "cartId & itemId required" });

    const cart = await Cart.findById(cartId);
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const item = cart.items.id(itemId);
    if (!item) return res.status(404).json({ message: "Item not found" });

    item.quantity = quantity;

    await cart.save();
    res.json({ message: "Quantity updated", cart });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===========================
// REMOVE ITEM
// ===========================
router.delete("/remove", async (req, res) => {
  try {
    const { cartId, itemId } = req.body;

    const cart = await Cart.findById(cartId);
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = cart.items.filter((i) => i._id != itemId);
    await cart.save();

    res.json({ message: "Item removed", cart });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===========================
// GET CART (user or guest)
// ===========================
router.get("/", async (req, res) => {
  try {
    const { userId, guestId } = req.query;

    let cart;

    if (userId) cart = await Cart.findOne({ userId }).populate("items.productId");
    else if (guestId) cart = await Cart.findOne({ guestId }).populate("items.productId");
    else return res.status(400).json({ message: "send userId or guestId" });

    res.json(cart || { items: [] });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
