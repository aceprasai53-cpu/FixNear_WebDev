
const express = require("express");
const router = express.Router();

const {
    createResolution,
    getResolutions,
    updateResolution,
    deleteResolution
} = require("../controllers/resolutionController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Admin-only operations
router.post("/", protect, adminOnly, createResolution);
router.put("/:id", protect, adminOnly, updateResolution);
router.delete("/:id", protect, adminOnly, deleteResolution);

// Logged-in users can view resolution updates
router.get("/report/:reportId", protect, getResolutions);

module.exports = router;
