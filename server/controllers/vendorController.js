// vendorController.js
// Powers the Vendor Dashboard: quick stats plus a detailed sales summary
// showing how each of the vendor's products is performing.

const Product = require("../models/Product");
const Order = require("../models/Order");

// A stock level at or below this number is considered "low stock"
const LOW_STOCK_THRESHOLD = 5;

// ---------------------------------------------------
// @desc    Get quick overview stats for the Vendor Dashboard
// @route   GET /api/vendor/dashboard
// ---------------------------------------------------
const getDashboardStats = async (req, res) => {
  try {
    const vendorId = req.user._id;

    // Total number of products this vendor has listed
    const totalProducts = await Product.countDocuments({ vendor: vendorId });

    // Products that are running low on stock (helps the vendor restock in time)
    const lowStockProducts = await Product.countDocuments({
      vendor: vendorId,
      stock: { $lte: LOW_STOCK_THRESHOLD },
    });

    // Total number of orders that include at least one of this vendor's products
    const totalOrders = await Order.countDocuments({ "items.vendor": vendorId });

    // Total revenue earned by this vendor (excluding cancelled orders)
    // We use an aggregation pipeline to "unwind" the items array and sum up
    // (price * quantity) only for items belonging to this vendor.
    const salesResult = await Order.aggregate([
      { $match: { status: { $ne: "Cancelled" } } },
      { $unwind: "$items" },
      { $match: { "items.vendor": vendorId } },
      {
        $group: {
          _id: null,
          totalSales: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          totalUnitsSold: { $sum: "$items.quantity" },
        },
      },
    ]);

    const totalSales = salesResult.length > 0 ? salesResult[0].totalSales : 0;
    const totalUnitsSold = salesResult.length > 0 ? salesResult[0].totalUnitsSold : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        lowStockProducts,
        totalOrders,
        totalSales,
        totalUnitsSold,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Get a detailed sales summary broken down by product
// @route   GET /api/vendor/sales-summary
// ---------------------------------------------------
const getSalesSummary = async (req, res) => {
  try {
    const vendorId = req.user._id;

    // Group all order items belonging to this vendor by product,
    // so we can see units sold and revenue generated PER PRODUCT.
    const summary = await Order.aggregate([
      { $match: { status: { $ne: "Cancelled" } } },
      { $unwind: "$items" },
      { $match: { "items.vendor": vendorId } },
      {
        $group: {
          _id: "$items.product",
          productName: { $first: "$items.name" },
          unitsSold: { $sum: "$items.quantity" },
          revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
        },
      },
      { $sort: { revenue: -1 } }, // Best-selling products first
    ]);

    res.status(200).json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboardStats, getSalesSummary };
