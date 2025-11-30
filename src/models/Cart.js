const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  guestId: String,
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
      size: String,
      quantity: Number,
      price: Number
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model("Cart", cartSchema);