// seedAdmin.js
// Admin accounts are NOT created through public registration (for security reasons).
// Run this script ONCE to create the first Admin account directly in the database.
//
// How to run:
//   node server/config/seedAdmin.js
//
// It reads ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD from your .env file.

const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectDB = require("./db");
const User = require("../models/User");

dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDB();

    const adminEmail = process.env.ADMIN_EMAIL || "admin@localmarket.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
    const adminName = process.env.ADMIN_NAME || "Super Admin";

    // Check if an admin already exists so we don't create duplicates
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log("Admin account already exists. No action taken.");
      process.exit(0);
    }

    // Create the admin (password is hashed automatically by the User model)
    await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: "admin",
    });

    console.log("Admin account created successfully!");
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed admin:", error.message);
    process.exit(1);
  }
};

seedAdmin();
