const express = require("express");
const router = express.Router();

const {
    registerUser,
    updateProfilePicture
} = require("../controllers/userController");

const upload = require("../middleware/uploadMiddleware");
const { protect } = require("../middleware/authMiddleware");

// User registration with required profile picture
router.post(
    "/register",
    upload.single("profile_picture"),
    registerUser
);

// Update profile picture for logged-in users and admins
router.put(
    "/profile-picture",
    protect,
    upload.single("profile_picture"),
    updateProfilePicture
);

module.exports = router;