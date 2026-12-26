
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./src/config/database");
const categoryRoutes = require("./src/routes/categoryRoutes");
const userRoutes = require("./src/routes/userRoutes");
const authRoutes = require("./src/routes/authRoutes");
const reportRoutes = require("./src/routes/reportRoutes");
const { protect } = require("./src/middleware/authMiddleware");
const commentRoutes = require("./src/routes/commentRoutes");
const resolutionRoutes = require("./src/routes/resolutionRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

const PORT = process.env.PORT || 5000;

// Backend test
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "FixNear backend is running!"
    });
});

// Database connection test
app.get("/api/health/db", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT current_database() AS database, NOW() AS time"
        );

        res.json({
            success: true,
            message: "Database connected successfully!",
            data: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// API routes
app.use("/api/categories", categoryRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/resolutions", resolutionRoutes);

// Protected route test
app.get("/api/auth/profile", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Access granted",
        user: req.user
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`FixNear server running on port ${PORT}`);
});
