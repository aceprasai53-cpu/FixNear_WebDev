
const express = require("express");
const router = express.Router();

const {
    registerUser,
    updateProfilePicture,
    getAllUsers
} = require("../controllers/userController");

const upload = require("../middleware/uploadMiddleware");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// User registration with required profile picture
router.post(
    "/register",
    upload.single("profile_picture"),
    registerUser
);

// Update logged-in user's profile picture
router.put(
    "/profile-picture",
    protect,
    upload.single("profile_picture"),
    updateProfilePicture
);

// Admin can view all registered users
router.get(
    "/",
    protect,
    adminOnly,
    getAllUsers
);

module.exports = router;
