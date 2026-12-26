
const express = require("express");
const router = express.Router();

const {
    createResolution,
    getResolutions,
    updateResolution,
    deleteResolution
} = require("../controllers/resolutionController");

const { protect, adminOnly } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Admin-only operations with proof photo upload
router.post("/", protect, adminOnly, upload.single("proof_photo"), createResolution);
router.put("/:id", protect, adminOnly, upload.single("proof_photo"), updateResolution);
router.delete("/:id", protect, adminOnly, deleteResolution);

// Logged-in users can view resolution updates
router.get("/report/:reportId", protect, getResolutions);

module.exports = router;
