// cartRoutes.js
// All cart routes require the user to be logged in as a Customer.

const express = require("express");
const router = express.Router();

const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require("../controllers/cartController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Every route below first checks the user is logged in ("protect"),
// then checks their role is "customer" ("authorize").
router.get("/", protect, authorize("customer"), getCart);
router.post("/", protect, authorize("customer"), addToCart);
router.put("/:productId", protect, authorize("customer"), updateCartItem);
router.delete("/:productId", protect, authorize("customer"), removeCartItem);
router.delete("/", protect, authorize("customer"), clearCart);

module.exports = router;
