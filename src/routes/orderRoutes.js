const express = require("express");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");

const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");

const router = express.Router();

// ===============================
// CHECKOUT  (NO PAYMENT)
// ===============================
router.post("/checkout", async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) return res.status(400).json({ message: "userId required" });

    const cart = await Cart.findOne({ userId });

    if (!cart || cart.items.length === 0)
      return res.status(400).json({ message: "Cart is empty" });

    // Prepare order items with price
    const orderItems = [];

    for (let item of cart.items) {
      const product = await Product.findById(item.productId);

      orderItems.push({
        productId: product._id,
        size: item.size,
        quantity: item.quantity,
        price: product.price
      });
    }

    // Calculate total
    const totalAmount = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // Create order
    const order = await Order.create({
      userId,
      items: orderItems,
      totalAmount
    });

    // ===============================
    // SEND ORDER EMAIL
    // ===============================
    const user = await User.findById(userId);

    const emailHTML = `
      <h2>Order Confirmation</h2>
      <p>Your order has been placed successfully!</p>
      <h3>Order ID: ${order._id}</h3>
      <p>Date: ${order.orderDate}</p>
      <h3>Items:</h3>
      <ul>
        ${order.items
          .map(
            (item) =>
              `<li>${item.productId} - Size: ${item.size} - Qty: ${item.quantity} - Price: ₹${item.price}</li>`
          )
          .join("")}
      </ul>
      <h3>Total Amount: ₹${order.totalAmount}</h3>
      <p>Thank you for shopping with us.</p>
    `;

    await sendEmail(user.email, "Your Order Confirmation", emailHTML);

    // clear user cart
    cart.items = [];
    await cart.save();

    res.json({
      message: "Order placed successfully",
      order
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
