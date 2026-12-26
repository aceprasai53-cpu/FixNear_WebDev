
const express = require("express");
const router = express.Router();

const {
    createReport,
    getReports,
    updateReport,
    deleteReport
} = require("../controllers/reportController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Create report with optional photo upload
router.post("/", protect, upload.single("photo"), createReport);

// Read reports
router.get("/", protect, getReports);

// Update report
router.put("/:id", protect, updateReport);

// Delete report
router.delete("/:id", protect, deleteReport);

module.exports = router;
