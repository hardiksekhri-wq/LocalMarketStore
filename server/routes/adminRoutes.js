// adminRoutes.js
// Every route in this file is restricted to logged-in Admins only.
// Powers: Admin Dashboard, Manage Users, Manage Vendors, Manage Products,
// Manage Orders, and Manage Categories.

const express = require("express");
const router = express.Router();

const {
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
} = require("../controllers/adminController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Every route below requires a valid token AND the "admin" role
router.use(protect, authorize("admin"));

// ---------- Dashboard ----------
router.get("/dashboard", getDashboardStats);

// ---------- Manage Users (Customers) ----------
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.patch("/users/:id/status", toggleUserStatus);
router.delete("/users/:id", deleteUser);

// ---------- Manage Vendors ----------
router.get("/vendors", getAllVendors);
router.get("/vendors/:id", getVendorById);
router.patch("/vendors/:id/status", toggleVendorStatus);
router.delete("/vendors/:id", deleteVendor);

// ---------- Manage Products ----------
router.get("/products", getAllProducts);
router.patch("/products/:id/status", toggleProductStatus);
router.delete("/products/:id", deleteProduct);

// ---------- Manage Orders ----------
// (Viewing a single order & updating its status is handled by /api/orders/:id
// and /api/orders/:id/status in orderRoutes.js, which already permit Admin access)
router.get("/orders", getAllOrders);

// ---------- Manage Categories ----------
router.post("/categories", createCategory);
router.put("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

module.exports = router;
