// categoryController.js
// For this module we only need to LIST categories (used to build the
// "Filter by Category" dropdown for customers and the category picker for vendors).
// Full category management (create/edit/delete) belongs to the Admin module.

const Category = require("../models/Category");

// ---------------------------------------------------
// @desc    Get all categories
// @route   GET /api/categories
// ---------------------------------------------------
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.status(200).json({ success: true, count: categories.length, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getCategories };
