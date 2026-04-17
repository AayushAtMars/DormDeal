const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * Helper — generate a signed JWT for a given user ID.
 * Token expires in 7 days.
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// ─────────────────────────────────────────────
// POST /api/auth/register
// Body: { name, email, password, hostelName, roomNumber, phone }
// ─────────────────────────────────────────────
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, hostelName, roomNumber, phone } = req.body;

    // 1. Validate all required fields
    if (!name || !email || !password || !hostelName || !roomNumber || !phone) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // 2. Check for duplicate email
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    // 3. Hash the password (salt rounds = 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Create and save the user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      hostelName,
      roomNumber,
      phone,
    });

    // 5. Return JWT + basic user info
    const token = generateToken(user._id);

    res.status(201).json({
      message: "Registration successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        hostelName: user.hostelName,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Register error:", error.message);
    res.status(500).json({ message: "Server error during registration." });
  }
});

// ─────────────────────────────────────────────
// POST /api/auth/login
// Body: { email, password }
// ─────────────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate inputs
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // 2. Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // 3. Check if account is active
    if (!user.isActive) {
      return res.status(403).json({ message: "Your account has been deactivated. Contact support." });
    }

    // 4. Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // 5. Return JWT + user info
    const token = generateToken(user._id);

    res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        hostelName: user.hostelName,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Server error during login." });
  }
});

// ─────────────────────────────────────────────
// GET /api/auth/me   [Protected]
// Returns the logged-in user's profile (no password)
// ─────────────────────────────────────────────
router.get("/me", authMiddleware, async (req, res) => {
  try {
    // req.user is set by authMiddleware (password already excluded)
    res.status(200).json({ user: req.user });
  } catch (error) {
    console.error("/me error:", error.message);
    res.status(500).json({ message: "Server error." });
  }
});

module.exports = router;
