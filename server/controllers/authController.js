// authController.js
// This file contains all the logic for registration and login.
// Controllers only handle "business logic" - the routes file decides which
// controller function runs for which URL.

const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ---------- Helper Function ----------
// Generates a signed JWT token containing the user's id and role.
// This token is what the frontend will store and send with future requests.
const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role: role }, // Payload - data stored inside the token
    process.env.JWT_SECRET, // Secret key used to sign the token
    { expiresIn: "7d" } // Token becomes invalid after 7 days
  );
};

// A small helper to shape the JSON response the same way everywhere
const sendAuthResponse = (res, statusCode, user, token) => {
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      shopName: user.shopName,
    },
  });
};

// ---------------------------------------------------
// @desc    Register a new Customer
// @route   POST /api/auth/register/customer
// ---------------------------------------------------
const registerCustomer = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    // Create the customer. Password hashing happens automatically
    // inside the User model's pre-save hook.
    const customer = await User.create({
      name,
      email,
      password,
      phone,
      address,
      role: "customer", // Role is forced here so users cannot register themselves as admin/vendor
    });

    const token = generateToken(customer._id, customer.role);
    sendAuthResponse(res, 201, customer, token);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Register a new Vendor
// @route   POST /api/auth/register/vendor
// ---------------------------------------------------
const registerVendor = async (req, res) => {
  try {
    const { name, email, password, phone, address, shopName } = req.body;

    if (!name || !email || !password || !shopName) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password, and shop name are required",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const vendor = await User.create({
      name,
      email,
      password,
      phone,
      address,
      shopName,
      role: "vendor", // Role is forced here as well
    });

    const token = generateToken(vendor._id, vendor.role);
    sendAuthResponse(res, 201, vendor, token);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Login for Customer OR Vendor
// @route   POST /api/auth/login
// ---------------------------------------------------
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find the user and make sure the password field is included
    // (it is excluded by default in some queries, but not here since we didn't use .select("-password"))
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // This route is only meant for customers and vendors.
    // Admin has a separate, more restricted login route below.
    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admins must use the admin login route",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked. Please contact admin.",
      });
    }

    // Compare the entered password with the hashed password in the database
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id, user.role);
    sendAuthResponse(res, 200, user, token);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Login for Admin only
// @route   POST /api/auth/admin/login
// ---------------------------------------------------
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const admin = await User.findOne({ email, role: "admin" });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials",
      });
    }

    const isPasswordCorrect = await admin.comparePassword(password);
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials",
      });
    }

    const token = generateToken(admin._id, admin.role);
    sendAuthResponse(res, 200, admin, token);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------------------------------
// @desc    Get the currently logged-in user's profile
// @route   GET /api/auth/me
// (Protected route - used by the frontend to check "who am I?" after login)
// ---------------------------------------------------
const getMe = async (req, res) => {
  // req.user is attached by the "protect" middleware
  res.status(200).json({
    success: true,
    user: req.user,
  });
};

module.exports = {
  registerCustomer,
  registerVendor,
  login,
  adminLogin,
  getMe,
};
