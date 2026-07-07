// Product.js
// This model represents a single product listed by a Vendor.
// Each product belongs to one Vendor (User) and one Category.

const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    stock: {
      type: Number,
      required: [true, "Stock quantity is required"],
      min: [0, "Stock cannot be negative"],
      default: 0,
    },
    image: {
      // Stores the path/filename of the uploaded product image
      // Example: "/images/products/tomato.jpg"
      type: String,
      default: "/images/no-image.png",
    },
    category: {
      // Reference to the Category collection
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Product category is required"],
    },
    vendor: {
      // Reference to the User collection (the vendor who owns this product)
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Vendor is required"],
    },
    isActive: {
      // Allows a vendor or admin to hide a product without deleting it
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index to make searching products by name faster
productSchema.index({ name: "text", description: "text" });

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
