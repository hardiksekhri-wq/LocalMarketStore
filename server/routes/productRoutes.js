// productRoutes.js
// Defines all product-related URLs.
// Some routes are public (anyone can browse products), others require
// the user to be logged in AND have the "vendor" role.

const express = require("express");
const router = express.Router();

const {
  createProduct,
  getProducts,
  getProductById,
  getMyProducts,
  updateProduct,
  deleteProduct,
  updateStock,
} = require("../controllers/productController");

const { protect, authorize } = require("../middleware/authMiddleware");

// ---------- Public Routes ----------
// Anyone (even logged-out visitors) can browse and search products
router.get("/", getProducts);

// IMPORTANT: this specific route must be declared BEFORE "/:id" below,
// otherwise Express would think "vendor" is a product id.
router.get("/vendor/my-products", protect, authorize("vendor"), getMyProducts);

router.get("/:id", getProductById);

// ---------- Vendor-only Routes ----------
router.post("/", protect, authorize("vendor"), createProduct);
router.put("/:id", protect, authorize("vendor"), updateProduct);
router.delete("/:id", protect, authorize("vendor"), deleteProduct);
router.patch("/:id/stock", protect, authorize("vendor"), updateStock);

module.exports = router;
