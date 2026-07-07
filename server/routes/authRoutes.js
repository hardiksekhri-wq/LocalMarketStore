// authRoutes.js
// This file defines all authentication-related URLs (endpoints) and connects
// each one to its corresponding controller function.

const express = require("express");
const router = express.Router();

const {
  registerCustomer,
  registerVendor,
  login,
  adminLogin,
  getMe,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// ---------- Public Routes (no login required) ----------

// Customer registration
router.post("/register/customer", registerCustomer);

// Vendor registration
router.post("/register/vendor", registerVendor);

// Customer & Vendor login (shared route)
router.post("/login", login);

// Admin login (separate, restricted route)
router.post("/admin/login", adminLogin);

// ---------- Protected Route (login required) ----------

// Returns the profile of whoever is currently logged in
// "protect" middleware runs first to verify the JWT token
router.get("/me", protect, getMe);

module.exports = router;
