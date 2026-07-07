// Cart.js
// This model represents a single Customer's shopping cart.
// Each customer has exactly ONE cart document, which holds an array of items.
// Keeping the cart in the database (instead of only in the browser) means
// the customer's cart is preserved even if they log out and log back in later.

const mongoose = require("mongoose");

// Sub-schema for a single item inside the cart
const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"],
      default: 1,
    },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // Enforces ONE cart per customer
    },
    items: {
      type: [cartItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Cart = mongoose.model("Cart", cartSchema);

module.exports = Cart;
