const express = require("express");
const User = require("../models/User");
const Listing = require("../models/Listing");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

/**
 * All admin routes require both Authentication and Admin privileges
 */
router.use(authMiddleware);
router.use(adminMiddleware);


// ── 1. Users Management ──

// Get all users (except super admins if needed, but here we just get all)
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    console.error("Fetch users error:", err);
    res.status(500).json({ message: "Server error fetching users" });
  }
});

// Toggle User Active Status (Freeze/Unfreeze)
router.patch("/users/:id/toggle-status", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Prevent freezing oneself
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot freeze your own account" });
    }

    user.isActive = !user.isActive;
    await user.save();
    
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`, user });
  } catch (err) {
    console.error("Toggle user error:", err);
    res.status(500).json({ message: "Server error updating user status" });
  }
});


// ── 2. Listings Management ──

// Get ALL listings (including unapproved and sold) for admin dashboard
router.get("/listings", async (req, res) => {
  try {
    // Sort so unapproved items are at the top, then newest
    const listings = await Listing.find()
      .populate("userId", "name email isActive")
      .sort({ isApproved: 1, createdAt: -1 });
    res.json({ listings });
  } catch (err) {
    console.error("Fetch admin listings error:", err);
    res.status(500).json({ message: "Server error fetching listings" });
  }
});

// Approve a listing
router.patch("/listings/:id/approve", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });

    listing.isApproved = true;
    await listing.save();
    
    res.json({ message: "Listing approved successfully", listing });
  } catch (err) {
    console.error("Approve listing error:", err);
    res.status(500).json({ message: "Server error approving listing" });
  }
});

// Delete (Reject) a listing
router.delete("/listings/:id", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });

    await listing.remove();
    
    res.json({ message: "Listing deleted successfully" });
  } catch (err) {
    console.error("Delete listing error:", err);
    res.status(500).json({ message: "Server error deleting listing" });
  }
});

module.exports = router;
