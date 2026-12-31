
const express = require("express");
const router = express.Router();

const {
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory
} = require("../controllers/categoryController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Anyone can view categories
router.get("/", getCategories);

// Only admins can manage categories
router.post("/", protect, adminOnly, createCategory);
router.put("/:id", protect, adminOnly, updateCategory);
router.delete("/:id", protect, adminOnly, deleteCategory);

module.exports = router;
