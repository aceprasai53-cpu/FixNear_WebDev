
const express = require("express");
const router = express.Router();

const {
    createReport,
    getReports,
    updateReport,
    deleteReport
} = require("../controllers/reportController");

const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, createReport);
router.get("/", protect, getReports);
router.put("/:id", protect, updateReport);
router.delete("/:id", protect, deleteReport);

module.exports = router;
