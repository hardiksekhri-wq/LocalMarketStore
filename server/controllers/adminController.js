// adminController.js
// Powers the Admin Dashboard and all Admin-only management screens:
// Manage Users (customers), Manage Vendors, Manage Products, Manage Orders.
// Category management is also included here since, in this project, Categories
// are created and maintained by the Admin (Vendors only choose from existing ones).

const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Category = require("../models/Category");

// =====================================================
// DASHBOARD
// =====================================================

// ---------------------------------------------------
// @desc    Get overview stats for the Admin Dashboard
// @route   GET /api/admin/dashboard
// ---------------------------------------------------
const getDashboardStats = async (req, res) => {
  try {
    const totalCustomers = await User.countDocuments({ role: "customer" });
    const totalVendors = await User.countDocuments({ role: "vendor" });
    const activeVendors = await User.countDocuments({ role: "vendor", isActive: true });
    const blockedUsers = await User.countDocuments({ isActive: false });

    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });

    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status: "Pending" });

    // Total revenue across the whole platform (excluding cancelled orders)
    const revenueResult = await Order.aggregate([
      { $match: { status: { $ne: "Cancelled" } } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Most recent 5 orders, for a quick activity feed on the dashboard
    const recentOrders = await Order.find()
      .populate("customer", "name email")
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        totalCustomers,
        totalVendors,
        activeVendors,
        blockedUsers,
        totalProducts,
        activeProducts,
        totalOrders,
        pendingOrders,
        totalRevenue,
      },
      recentOrders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =====================================================
// MANAGE USERS (Customers)
// =====================================================

// ---------------------------------------------------
// @desc    Get all customers (with optional search)
// @route   GET /api/admin/users?search=
// ---------------------------------------------------
const getAllUsers = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = { role: "customer" };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Get a single customer's details
// @route   GET /api/admin/users/:id
// ---------------------------------------------------
const getUserById = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: "customer" }).select(
      "-password"
    );
    if (!user) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Block / Unblock a customer account
// @route   PATCH /api/admin/users/:id/status
// ---------------------------------------------------
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: "customer" });
    if (!user) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `Customer has been ${user.isActive ? "unblocked" : "blocked"}`,
      user: { id: user._id, isActive: user.isActive },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Delete a customer account
// @route   DELETE /api/admin/users/:id
// ---------------------------------------------------
const deleteUser = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: "customer" });
    if (!user) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }

    await user.deleteOne();
    res.status(200).json({ success: true, message: "Customer deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =====================================================
// MANAGE VENDORS
// =====================================================

// ---------------------------------------------------
// @desc    Get all vendors (with optional search)
// @route   GET /api/admin/vendors?search=
// ---------------------------------------------------
const getAllVendors = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = { role: "vendor" };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { shopName: { $regex: search, $options: "i" } },
      ];
    }

    const vendors = await User.find(filter).select("-password").sort({ createdAt: -1 });

    // Attach a quick product count per vendor - handy for the Manage Vendors table
    const vendorsWithCounts = await Promise.all(
      vendors.map(async (vendor) => {
        const productCount = await Product.countDocuments({ vendor: vendor._id });
        return { ...vendor.toObject(), productCount };
      })
    );

    res.status(200).json({ success: true, count: vendorsWithCounts.length, vendors: vendorsWithCounts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Get a single vendor's details
// @route   GET /api/admin/vendors/:id
// ---------------------------------------------------
const getVendorById = async (req, res) => {
  try {
    const vendor = await User.findOne({ _id: req.params.id, role: "vendor" }).select(
      "-password"
    );
    if (!vendor) {
      return res.status(404).json({ success: false, message: "Vendor not found" });
    }
    const productCount = await Product.countDocuments({ vendor: vendor._id });
    res.status(200).json({ success: true, vendor: { ...vendor.toObject(), productCount } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Approve / Block a vendor account
// @route   PATCH /api/admin/vendors/:id/status
// ---------------------------------------------------
const toggleVendorStatus = async (req, res) => {
  try {
    const vendor = await User.findOne({ _id: req.params.id, role: "vendor" });
    if (!vendor) {
      return res.status(404).json({ success: false, message: "Vendor not found" });
    }

    vendor.isActive = !vendor.isActive;
    await vendor.save();

    res.status(200).json({
      success: true,
      message: `Vendor has been ${vendor.isActive ? "unblocked" : "blocked"}`,
      vendor: { id: vendor._id, isActive: vendor.isActive },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Delete a vendor account
// @route   DELETE /api/admin/vendors/:id
// ---------------------------------------------------
const deleteVendor = async (req, res) => {
  try {
    const vendor = await User.findOne({ _id: req.params.id, role: "vendor" });
    if (!vendor) {
      return res.status(404).json({ success: false, message: "Vendor not found" });
    }

    await vendor.deleteOne();
    // Also remove all products that belonged to this vendor so the storefront
    // never shows orphaned products.
    await Product.deleteMany({ vendor: vendor._id });

    res.status(200).json({ success: true, message: "Vendor and their products deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =====================================================
// MANAGE PRODUCTS
// =====================================================

// ---------------------------------------------------
// @desc    Get every product on the platform (active + inactive)
// @route   GET /api/admin/products?search=&category=
// ---------------------------------------------------
const getAllProducts = async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (category) {
      filter.category = category;
    }

    const products = await Product.find(filter)
      .populate("category", "name")
      .populate("vendor", "name shopName email")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Activate / Deactivate (hide) any product on the platform
// @route   PATCH /api/admin/products/:id/status
// ---------------------------------------------------
const toggleProductStatus = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    product.isActive = !product.isActive;
    await product.save();

    res.status(200).json({
      success: true,
      message: `Product has been ${product.isActive ? "activated" : "deactivated"}`,
      product: { id: product._id, isActive: product.isActive },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Delete any product on the platform
// @route   DELETE /api/admin/products/:id
// ---------------------------------------------------
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    await product.deleteOne();
    res.status(200).json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =====================================================
// MANAGE ORDERS
// =====================================================

// ---------------------------------------------------
// @desc    Get every order on the platform
// @route   GET /api/admin/orders?status=
// ---------------------------------------------------
const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Note: Viewing a single order (GET /api/orders/:id) and updating an order's
// status (PUT /api/orders/:id/status) are already handled by orderController.js
// and orderRoutes.js, and already allow the "admin" role - no need to duplicate them.

// =====================================================
// MANAGE CATEGORIES (supporting feature - Admin maintains the category list
// that Vendors pick from when creating products, and Customers filter by)
// =====================================================

// ---------------------------------------------------
// @desc    Create a new category
// @route   POST /api/admin/categories
// ---------------------------------------------------
const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: "Category name is required" });
    }

    const existing = await Category.findOne({ name });
    if (existing) {
      return res.status(400).json({ success: false, message: "This category already exists" });
    }

    const category = await Category.create({ name, description });
    res.status(201).json({ success: true, category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Update a category
// @route   PUT /api/admin/categories/:id
// ---------------------------------------------------
const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    const { name, description } = req.body;
    if (name !== undefined) category.name = name;
    if (description !== undefined) category.description = description;

    await category.save();
    res.status(200).json({ success: true, category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Delete a category
// @route   DELETE /api/admin/categories/:id
// ---------------------------------------------------
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    const productsUsingCategory = await Product.countDocuments({ category: category._id });
    if (productsUsingCategory > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete - ${productsUsingCategory} product(s) still use this category`,
      });
    }

    await category.deleteOne();
    res.status(200).json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  getUserById,
  toggleUserStatus,
  deleteUser,
  getAllVendors,
  getVendorById,
  toggleVendorStatus,
  deleteVendor,
  getAllProducts,
  toggleProductStatus,
  deleteProduct,
  getAllOrders,
  createCategory,
  updateCategory,
  deleteCategory,
};
