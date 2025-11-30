const express = require("express");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const auth = require("../middleware/auth"); // Auth middleware import cheyyali

const router = express.Router();

// ===============================
// CHECKOUT ROUTE
// ===============================
router.post("/checkout", auth, async (req, res) => {
  try {
    // Security Fix: userId ni token nundi tiskovali (middleware dwara)
    const userId = req.user.userId;

    const cart = await Cart.findOne({ userId });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // Order items prepare cheyyadam
    const orderItems = [];
    let totalAmount = 0;

    for (let item of cart.items) {
      const product = await Product.findById(item.productId);
      if (product) {
        orderItems.push({
          productId: product._id,
          size: item.size,
          quantity: item.quantity,
          price: product.price
        });
        totalAmount += product.price * item.quantity;
      }
    }

    // Order Create cheyyadam
    const order = await Order.create({
      userId,
      items: orderItems,
      totalAmount
    });

    // Cart clear cheyyadam
    cart.items = [];
    await cart.save();

    // ===============================
    // EMAIL SENDING (SAFE MODE)
    // ===============================
    // Ikkada try-catch pettam. Email fail ayina, order success response veltundi.
    try {
      const user = await User.findById(userId);
      const emailHTML = `
        <h2>Order Confirmation</h2>
        <p>Your order has been placed successfully!</p>
        <h3>Order ID: ${order._id}</h3>
        <h3>Total Amount: ₹${totalAmount}</h3>
        <p>Thank you for shopping with us.</p>
      `;

      await sendEmail(user.email, "Your Order Confirmation", emailHTML);
      console.log("Email sent successfully to:", user.email);
    } catch (emailErr) {
      console.log("Warning: Email sending failed, but order is placed.", emailErr.message);
      // Server crash avvadu, just console lo error chupistundi.
    }

    res.json({
      message: "Order placed successfully",
      order
    });

  } catch (err) {
    console.error("Checkout Error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;