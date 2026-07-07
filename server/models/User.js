// User.js
// This model represents every person who uses the system - Customers, Vendors, and Admins.
// We use a single "role" field to separate the three types of users instead of creating
// three different collections. This keeps the database simple for a university project.

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Define the structure (schema) of a User document
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // No two users can register with the same email
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["customer", "vendor", "admin"], // Only these 3 values are allowed
      default: "customer",
    },
    phone: {
      type: String,
      default: "",
    },
    address: {
      type: String,
      default: "",
    },
    // This field is only meaningful for vendors, but it's easier to keep it
    // on the same User model rather than creating a separate Vendor collection.
    shopName: {
      type: String,
      default: "",
    },
    // Allows an Admin to block a Customer or Vendor without deleting their account
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

// ---------- Mongoose Middleware (Hooks) ----------

// This function runs automatically BEFORE a user document is saved to the database.
// It hashes (encrypts) the password so we never store plain text passwords.
userSchema.pre("save", async function (next) {
  // Only hash the password if it has been modified (or is new)
  // This prevents re-hashing an already-hashed password when updating other fields
  if (!this.isModified("password")) {
    return next();
  }

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
  this.password = await bcrypt.hash(this.password, saltRounds);
  next();
});

// ---------- Instance Method ----------

// This method lets us compare a plain text password (entered during login)
// with the hashed password stored in the database.
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create the model from the schema and export it
const User = mongoose.model("User", userSchema);

module.exports = User;
