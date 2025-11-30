const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    price: Number,
    image: String,
    category: String,        // Men / Women / Kids
    sizes: [String]          // ["S", "M", "L", "XL"]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);


