// seedData.js
// OPTIONAL helper script to quickly populate the database with sample records
// so the app can be demoed/tested without manually registering everything by hand.
//
// How to run (after seedAdmin.js has already been run once):
//   node server/config/seedData.js
//
// This script is safe to re-run: it checks for existing records before
// creating new ones, so it will not create duplicates.

const dotenv = require("dotenv");
const connectDB = require("./db");
const User = require("../models/User");
const Category = require("../models/Category");
const Product = require("../models/Product");

dotenv.config();

const categoriesToSeed = [
  { name: "Vegetables", description: "Fresh, locally grown vegetables" },
  { name: "Fruits", description: "Seasonal fresh fruits" },
  { name: "Bakery", description: "Breads, cakes, and baked goods" },
  { name: "Dairy", description: "Milk, cheese, and dairy products" },
  { name: "Handicrafts", description: "Handmade local crafts and decor" },
];

const seed = async () => {
  try {
    await connectDB();

    // ---------- Categories ----------
    const categoryDocs = {};
    for (const cat of categoriesToSeed) {
      let category = await Category.findOne({ name: cat.name });
      if (!category) {
        category = await Category.create(cat);
        console.log(`Category created: ${cat.name}`);
      }
      categoryDocs[cat.name] = category;
    }

    // ---------- Sample Vendor ----------
    let vendor = await User.findOne({ email: "vendor@localmarket.com" });
    if (!vendor) {
      vendor = await User.create({
        name: "Ramesh Kumar",
        email: "vendor@localmarket.com",
        password: "vendor123",
        role: "vendor",
        phone: "9876543210",
        address: "Sector 22, Chandigarh",
        shopName: "Ramesh Fresh Farm Store",
      });
      console.log("Sample vendor created: vendor@localmarket.com / vendor123");
    }

    // ---------- Sample Customer ----------
    let customer = await User.findOne({ email: "customer@localmarket.com" });
    if (!customer) {
      customer = await User.create({
        name: "Priya Sharma",
        email: "customer@localmarket.com",
        password: "customer123",
        role: "customer",
        phone: "9123456780",
        address: "Phase 5, Mohali, Punjab",
      });
      console.log("Sample customer created: customer@localmarket.com / customer123");
    }

    // ---------- Sample Products ----------
    const productsToSeed = [
      {
        name: "Fresh Tomatoes (1 kg)",
        description: "Farm-fresh, juicy red tomatoes picked this morning.",
        price: 40,
        stock: 100,
        category: categoryDocs["Vegetables"]._id,
        image: "/images/no-image.png",
      },
      {
        name: "Organic Spinach (500 g)",
        description: "Pesticide-free organic spinach, rich in iron.",
        price: 25,
        stock: 60,
        category: categoryDocs["Vegetables"]._id,
        image: "/images/no-image.png",
      },
      {
        name: "Alphonso Mangoes (1 dozen)",
        description: "Sweet, ripe Alphonso mangoes sourced locally.",
        price: 350,
        stock: 30,
        category: categoryDocs["Fruits"]._id,
        image: "/images/no-image.png",
      },
      {
        name: "Whole Wheat Bread",
        description: "Freshly baked whole wheat bread loaf.",
        price: 45,
        stock: 40,
        category: categoryDocs["Bakery"]._id,
        image: "/images/no-image.png",
      },
      {
        name: "Farm Fresh Paneer (250 g)",
        description: "Soft, homemade-style paneer made from pure milk.",
        price: 90,
        stock: 50,
        category: categoryDocs["Dairy"]._id,
        image: "/images/no-image.png",
      },
      {
        name: "Handwoven Cane Basket",
        description: "Traditional handwoven cane basket, perfect for storage.",
        price: 250,
        stock: 15,
        category: categoryDocs["Handicrafts"]._id,
        image: "/images/no-image.png",
      },
    ];

    for (const p of productsToSeed) {
      const exists = await Product.findOne({ name: p.name, vendor: vendor._id });
      if (!exists) {
        await Product.create({ ...p, vendor: vendor._id });
        console.log(`Product created: ${p.name}`);
      }
    }

    console.log("\nSample data seeding complete!");
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed sample data:", error.message);
    process.exit(1);
  }
};

seed();
