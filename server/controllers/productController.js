// productController.js
// Handles everything related to products: creating, editing, deleting,
// browsing/searching (customer side), and stock/inventory updates (vendor side).

const Product = require("../models/Product");
const Category = require("../models/Category");

// ---------------------------------------------------
// @desc    Create a new product (Vendor only)
// @route   POST /api/products
// ---------------------------------------------------
const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, category, image } = req.body;

    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: "Name, description, price, and category are required",
      });
    }

    // Make sure the category actually exists before linking a product to it
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(400).json({
        success: false,
        message: "Selected category does not exist",
      });
    }

    const product = await Product.create({
      name,
      description,
      price,
      stock: stock || 0,
      category,
      image, // Optional - falls back to default image defined in the model
      vendor: req.user._id, // Comes from the logged-in vendor (via "protect" middleware)
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Get all products (Customer browsing) with search + category filter + pagination
// @route   GET /api/products?search=&category=&page=&limit=
// ---------------------------------------------------
const getProducts = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 12 } = req.query;

    // Only show active products to customers
    const filter = { isActive: true };

    // Search Products: match the search text against name OR description
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } }, // "i" = case-insensitive
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by Category
    if (category) {
      filter.category = category;
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;

    // Fetch matching products, newest first
    const products = await Product.find(filter)
      .populate("category", "name")
      .populate("vendor", "name shopName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber);

    // Also send back the total count so the frontend can build pagination buttons
    const totalProducts = await Product.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: products.length,
      totalProducts,
      totalPages: Math.ceil(totalProducts / limitNumber),
      currentPage: pageNumber,
      products,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Get a single product's full details
// @route   GET /api/products/:id
// ---------------------------------------------------
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category", "name")
      .populate("vendor", "name shopName email");

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.status(200).json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Get all products belonging to the logged-in Vendor
// @route   GET /api/products/vendor/my-products
// ---------------------------------------------------
const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ vendor: req.user._id })
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Update a product (Vendor only, and only their OWN product)
// @route   PUT /api/products/:id
// ---------------------------------------------------
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // Ownership check: a vendor can only edit their own products
    if (product.vendor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to edit this product",
      });
    }

    const { name, description, price, stock, category, image, isActive } = req.body;

    // Only update fields that were actually sent in the request
    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (stock !== undefined) product.stock = stock;
    if (category !== undefined) product.category = category;
    if (image !== undefined) product.image = image;
    if (isActive !== undefined) product.isActive = isActive;

    const updatedProduct = await product.save();

    res.status(200).json({ success: true, product: updatedProduct });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Delete a product (Vendor only, and only their OWN product)
// @route   DELETE /api/products/:id
// ---------------------------------------------------
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    if (product.vendor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this product",
      });
    }

    await product.deleteOne();

    res.status(200).json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Update stock quantity only (Inventory Management)
// @route   PATCH /api/products/:id/stock
// ---------------------------------------------------
const updateStock = async (req, res) => {
  try {
    const { stock } = req.body;

    if (stock === undefined || stock < 0) {
      return res.status(400).json({
        success: false,
        message: "A valid, non-negative stock value is required",
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    if (product.vendor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update stock for this product",
      });
    }

    product.stock = stock;
    await product.save();

    res.status(200).json({
      success: true,
      message: "Stock updated successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  getMyProducts,
  updateProduct,
  deleteProduct,
  updateStock,
};
