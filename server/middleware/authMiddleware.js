// authMiddleware.js
// This file contains middleware functions that run BEFORE a route's controller.
// 1. protect       -> checks that the request has a valid JWT token (user is logged in)
// 2. authorize     -> checks that the logged-in user's role is allowed to access the route

const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ---------- protect ----------
// This middleware verifies the JWT token sent by the client and attaches
// the logged-in user's information to req.user so later controllers can use it.
const protect = async (req, res, next) => {
  let token;

  // Tokens are usually sent in the request header like this:
  // Authorization: Bearer <token>
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer")) {
    try {
      // Split "Bearer <token>" and take only the token part
      token = authHeader.split(" ")[1];

      // Verify the token using our secret key from .env
      // If the token is invalid or expired, this will throw an error
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find the user in the database using the id stored inside the token
      // We exclude the password field for security
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User belonging to this token no longer exists",
        });
      }

      if (!req.user.isActive) {
        return res.status(403).json({
          success: false,
          message: "Your account has been blocked. Please contact admin.",
        });
      }

      // Everything is fine, move on to the next function (the controller)
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, token failed or expired",
      });
    }
  } else {
    // No token was sent at all
    return res.status(401).json({
      success: false,
      message: "Not authorized, no token provided",
    });
  }
};

// ---------- authorize ----------
// This middleware checks whether the logged-in user's role is one of the
// allowed roles for a specific route.
// Usage example: authorize("admin", "vendor")
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // req.user is only available because "protect" middleware ran first
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This action requires one of these roles: ${allowedRoles.join(
          ", "
        )}`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
