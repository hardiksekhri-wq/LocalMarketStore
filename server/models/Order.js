// Order.js
// This model represents an order placed by a Customer.
// An order can contain multiple products (possibly from different vendors),
// so we store the items as an array of sub-documents inside the order itself.

const mongoose = require("mongoose");

// This is a sub-schema (not a separate collection) that describes
// a single line item inside an order.
const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    vendor: {
      // Storing the vendor here too makes it easy for a vendor
      // to query "show me all order items that belong to my products"
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      // We store the product name and price at the time of order,
      // in case the vendor later edits or deletes the product.
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"],
    },
  },
  { _id: false } // We don't need a separate _id for each item
);

const orderSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: function (items) {
          return items.length > 0;
        },
        message: "An order must contain at least one item",
      },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    shippingAddress: {
      type: String,
      required: [true, "Shipping address is required"],
    },
    status: {
      // Tracks the current stage of the order
      type: String,
      enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
  },
  {
    timestamps: true, // createdAt is used to show order date/order history
  }
);

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
