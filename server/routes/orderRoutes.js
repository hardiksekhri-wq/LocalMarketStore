// orderRoutes.js
// Defines all order-related URLs for both Customers and Vendors.

const express = require("express");
const router = express.Router();

const {
  checkout,
  getMyOrders,
  getOrderById,
  getVendorOrders,
  updateOrderStatus,
} = require("../controllers/orderController");

const { protect, authorize } = require("../middleware/authMiddleware");

// ---------- Customer Routes ----------
router.post("/checkout", protect, authorize("customer"), checkout);
router.get("/my-orders", protect, authorize("customer"), getMyOrders);

// ---------- Vendor Routes ----------
// IMPORTANT: declared BEFORE "/:id" so Express doesn't treat "vendor" as an order id.
router.get("/vendor/my-orders", protect, authorize("vendor"), getVendorOrders);
router.put("/:id/status", protect, authorize("vendor", "admin"), updateOrderStatus);

// ---------- Shared Route (Customer who owns it, Vendor on it, or Admin) ----------
router.get("/:id", protect, getOrderById);

module.exports = router;
