// app.js
// This is the main entry point of our backend server.
// It sets up Express, connects to MongoDB, and will later load all our routes.

// ---------- Import Required Packages ----------
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

// Load environment variables from the .env file into process.env
dotenv.config();

// Import the database connection function
const connectDB = require("./config/db");

// ---------- Initialize Express App ----------
const app = express();

// ---------- Connect to MongoDB ----------
connectDB();

// ---------- Core Middleware ----------
app.use(cors()); // Allows the frontend (running on a different port/file) to talk to this backend
app.use(express.json()); // Allows Express to understand JSON data sent in requests
app.use(express.urlencoded({ extended: true })); // Allows Express to understand form data

// ---------- Serve Frontend Files ----------
// This makes everything inside the "client" folder publicly accessible in the browser
// Example: client/index.html will be available at http://localhost:5000/index.html
app.use(express.static(path.join(__dirname, "..", "client")));

// ---------- Test Route ----------
// A simple route to confirm that the server is running correctly
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Local Market Online Store API is running fine!",
  });
});

// ---------- Application Routes ----------
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const vendorRoutes = require("./routes/vendorRoutes");
const adminRoutes = require("./routes/adminRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/vendor", vendorRoutes);
app.use("/api/admin", adminRoutes);

// ---------- Handle Unknown API Routes ----------
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// ---------- Start the Server ----------
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
