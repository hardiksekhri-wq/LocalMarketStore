// orderController.js
// Handles placing orders (checkout), viewing order history, and letting
// vendors view/update the status of orders that contain their products.

const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

// ---------------------------------------------------
// @desc    Checkout - convert the customer's cart into a real Order
// @route   POST /api/orders/checkout
// ---------------------------------------------------
const checkout = async (req, res) => {
  try {
    const { shippingAddress } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({
        success: false,
        message: "Shipping address is required",
      });
    }

    // Get the customer's cart and load full product details for each item
    const cart = await Cart.findOne({ customer: req.user._id }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: "Your cart is empty" });
    }

    const orderItems = [];
    let totalAmount = 0;

    // Step 1: Validate stock for EVERY item before changing anything in the database
    for (const cartItem of cart.items) {
      const product = cartItem.product;

      if (!product || !product.isActive) {
        return res.status(400).json({
          success: false,
          message: `A product in your cart is no longer available`,
        });
      }

      if (cartItem.quantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} unit(s) of "${product.name}" are available`,
        });
      }

      orderItems.push({
        product: product._id,
        vendor: product.vendor,
        name: product.name,
        price: product.price,
        quantity: cartItem.quantity,
      });

      totalAmount += product.price * cartItem.quantity;
    }

    // Step 2: Create the order
    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress,
      status: "Pending",
    });

    // Step 3: Reduce stock for each product (Inventory Management)
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }, // Decrease stock by the ordered quantity
      });
    }

    // Step 4: Empty the cart now that the order has been placed
    cart.items = [];
    await cart.save();

    res.status(201).json({ success: true, message: "Order placed successfully", order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Get the logged-in customer's own order history
// @route   GET /api/orders/my-orders
// ---------------------------------------------------
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Get a single order's full details
// @route   GET /api/orders/:id
// ---------------------------------------------------
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("customer", "name email");

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // Access control: only the customer who placed it, a vendor who has an
    // item in it, or an admin may view this order.
    const isOwner = order.customer._id.toString() === req.user._id.toString();
    const isVendorOnOrder = order.items.some(
      (item) => item.vendor.toString() === req.user._id.toString()
    );
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isVendorOnOrder && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to view this order",
      });
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Get all orders that contain at least one of the vendor's products
// @route   GET /api/orders/vendor/my-orders
// ---------------------------------------------------
const getVendorOrders = async (req, res) => {
  try {
    const orders = await Order.find({ "items.vendor": req.user._id })
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    // Optional: trim each order's items down to only this vendor's own items,
    // so a vendor never sees pricing details of another vendor's products.
    const vendorOrders = orders.map((order) => {
      const vendorItems = order.items.filter(
        (item) => item.vendor.toString() === req.user._id.toString()
      );
      return {
        _id: order._id,
        customer: order.customer,
        shippingAddress: order.shippingAddress,
        status: order.status,
        createdAt: order.createdAt,
        items: vendorItems,
      };
    });

    res.status(200).json({ success: true, count: vendorOrders.length, orders: vendorOrders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Update an order's status (Vendor updates orders containing their products)
// @route   PUT /api/orders/:id/status
// ---------------------------------------------------
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${allowedStatuses.join(", ")}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // A vendor may only update orders that contain at least one of their own products.
    // Admins (added in the Admin module) will be allowed to update any order.
    const isVendorOnOrder = order.items.some(
      (item) => item.vendor.toString() === req.user._id.toString()
    );

    if (req.user.role === "vendor" && !isVendorOnOrder) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this order",
      });
    }

    order.status = status;
    await order.save();

    res.status(200).json({ success: true, message: "Order status updated", order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  checkout,
  getMyOrders,
  getOrderById,
  getVendorOrders,
  updateOrderStatus,
};
