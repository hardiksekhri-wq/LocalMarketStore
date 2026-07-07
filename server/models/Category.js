// Category.js
// This model represents product categories (e.g. Vegetables, Bakery, Handicrafts).
// Categories are managed by the Admin and used by Vendors when adding products,
// and by Customers when filtering products.

const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Category = mongoose.model("Category", categorySchema);

module.exports = Category;
