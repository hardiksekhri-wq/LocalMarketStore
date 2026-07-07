// vendorRoutes.js
// Routes exclusive to the Vendor Dashboard (stats + sales summary).

const express = require("express");
const router = express.Router();

const { getDashboardStats, getSalesSummary } = require("../controllers/vendorController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/dashboard", protect, authorize("vendor"), getDashboardStats);
router.get("/sales-summary", protect, authorize("vendor"), getSalesSummary);

module.exports = router;
