// categoryRoutes.js
// Public route used to populate category dropdowns/filters on the frontend.

const express = require("express");
const router = express.Router();

const { getCategories } = require("../controllers/categoryController");

router.get("/", getCategories);

module.exports = router;
