
const pool = require("../config/database");
const bcrypt = require("bcryptjs");

// Register a new user
const registerUser = async (req, res) => {
    try {
        const { full_name, email, password } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Profile picture is required"
            });
        }

        if (full_name.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: "Full name must contain at least 3 characters"
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        if (password.length < 12) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 12 characters long"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const profilePicturePath = `uploads/${req.file.filename}`;

        const result = await pool.query(
            `INSERT INTO users
                (full_name, email, password, profile_picture)
             VALUES ($1, $2, $3, $4)
             RETURNING id, full_name, email, role, created_at, profile_picture`,
            [
                full_name.trim(),
                normalizedEmail,
                hashedPassword,
                profilePicturePath
            ]
        );

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};

// Update logged-in user's profile picture
const updateProfilePicture = async (req, res) => {
    try {
        const userId = req.user.id;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a profile picture"
            });
        }

        const profilePicturePath = `uploads/${req.file.filename}`;

        const result = await pool.query(
            `UPDATE users
             SET profile_picture = $1
             WHERE id = $2
             RETURNING id, full_name, email, role, created_at, profile_picture`,
            [profilePicturePath, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile picture updated successfully",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Profile picture update error:", error);

        return res.status(500).json({
            success: false,
            message: "Profile picture update failed"
        });
    }
};

// Get all registered users (admin dashboard)
const getAllUsers = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, full_name, email, role, created_at, profile_picture
             FROM users
             ORDER BY created_at DESC`
        );

        return res.status(200).json({
            success: true,
            message: "Users retrieved successfully",
            data: result.rows
        });

    } catch (error) {
        console.error("Get users error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve users"
        });
    }
};

module.exports = {
    registerUser,
    updateProfilePicture,
    getAllUsers
};
