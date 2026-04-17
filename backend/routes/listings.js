const express = require("express");
const Listing = require("../models/Listing");
const authMiddleware = require("../middleware/authMiddleware");
const { upload } = require("../config/cloudinary");

const router = express.Router();

// ─────────────────────────────────────────────
// GET /api/listings
// Public: Browse all active, approved listings
// Supports search, category, and basic sorting (Phase 3 foundation)
// ─────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, hostel, sort } = req.query;

    // Base query: MUST be available and admin-approved
    const query = { status: "available", isApproved: true };

    // Apply filters
    if (category) query.category = category;
    if (hostel)   query.hostelName = { $regex: new RegExp(hostel, "i") }; // case-insensitive exact/partial
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    
    // Text search using index from schema
    if (search) {
      query.$text = { $search: search };
    }

    // Sorting logic
    let sortObj = { createdAt: -1 }; // newest first (default)
    if (sort === "price_low")  sortObj = { price: 1, createdAt: -1 };
    if (sort === "price_high") sortObj = { price: -1, createdAt: -1 };

    // Pagination basics (Phase 3 foundation)
    const page  = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip  = (page - 1) * limit;

    const listings = await Listing.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .populate("userId", "name hostelName role"); // Get seller name

    const total = await Listing.countDocuments(query);

    res.status(200).json({
      listings,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error("GET /api/listings error:", error.message);
    res.status(500).json({ message: "Server error fetching listings." });
  }
});

// ─────────────────────────────────────────────
// GET /api/listings/my
// Protected: Get logged-in user's own listings (all statuses)
// Defined BEFORE /:id so Express doesn't treat "my" as an ID.
// ─────────────────────────────────────────────
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const listings = await Listing.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ listings });
  } catch (error) {
    console.error("GET /my error:", error.message);
    res.status(500).json({ message: "Server error fetching your listings." });
  }
});

// ─────────────────────────────────────────────
// GET /api/listings/:id
// Public: Get a single listing detail
// ─────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate("userId", "name");
    
    if (!listing) return res.status(404).json({ message: "Listing not found." });

    // Note: Guests can see it even if sold, but normally block unapproved
    if (!listing.isApproved) {
       return res.status(403).json({ message: "Listing pending admin approval." });
    }

    res.status(200).json({ listing });
  } catch (error) {
    if (error.kind === "ObjectId") return res.status(400).json({ message: "Invalid ID." });
    console.error("GET /:id error:", error.message);
    res.status(500).json({ message: "Server error fetching listing details." });
  }
});

// ─────────────────────────────────────────────
// POST /api/listings
// Protected: Create new listing (multipart/form-data)
// ─────────────────────────────────────────────
router.post("/", authMiddleware, upload.array("images", 3), async (req, res) => {
  try {
    const { title, description, price, category, contactName, contactPhone, contactEmail, hostelName } = req.body;

    // Validate required parts
    if (!title || !description || !price || !category || !contactName || !contactPhone || !contactEmail || !hostelName) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // Extract Cloudinary URLs from multer req.files
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      imageUrls = req.files.map(file => file.path);
    }

    const newListing = await Listing.create({
      userId: req.user._id, // from authMiddleware
      title,
      description,
      price: Number(price),
      category,
      images: imageUrls,
      contactName,
      contactPhone,
      contactEmail,
      hostelName,
    });

    res.status(201).json({ message: "Listing created successfully.", listing: newListing });
  } catch (error) {
    console.error("POST /api/listings error:", error.message);
    // Specifically catch Multer file size errors
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File too large. Max size is 5MB per image.' });
    }
    res.status(500).json({ message: "Server error creating listing. Ensure inputs are valid." });
  }
});

// ─────────────────────────────────────────────
// PUT /api/listings/:id
// Protected: Update OWN listing (multipart/form-data)
// ─────────────────────────────────────────────
router.put("/:id", authMiddleware, upload.array("images", 3), async (req, res) => {
  try {
    const targetListing = await Listing.findById(req.params.id);
    if (!targetListing) return res.status(404).json({ message: "Listing not found." });

    // Authorization check: only owner can edit (or admin later, but stick to owner for this route)
    if (targetListing.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to edit this listing." });
    }

    // Apply updates from req.body
    const fieldsToUpdate = ["title", "description", "price", "category", "contactName", "contactPhone", "contactEmail", "hostelName", "status"];
    
    fieldsToUpdate.forEach(field => {
       if (req.body[field] !== undefined) {
         targetListing[field] = field === "price" ? Number(req.body[field]) : req.body[field];
       }
    });

    // Handle new images (append or replace? Based on simple spec: we will completely replace if new files uploaded)
    if (req.files && req.files.length > 0) {
      // (Optional TODO) Send api call to cloudinary to delete old images to save space
      const newUrls = req.files.map(file => file.path);
      targetListing.images = newUrls;
    }

    const updatedListing = await targetListing.save();
    res.status(200).json({ message: "Listing updated successfully.", listing: updatedListing });

  } catch (error) {
    console.error("PUT /api/listings/:id error:", error.message);
    res.status(500).json({ message: "Server error updating listing." });
  }
});

// ─────────────────────────────────────────────
// DELETE /api/listings/:id
// Protected: Delete OWN listing
// ─────────────────────────────────────────────
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found." });

    // Authorization check
    if (listing.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this listing." });
    }

    await listing.deleteOne();
    
    // (Optional TODO) Send api call to cloudinary to delete images

    res.status(200).json({ message: "Listing deleted successfully." });
  } catch (error) {
    console.error("DELETE /api/listings/:id error:", error.message);
    res.status(500).json({ message: "Server error deleting listing." });
  }
});

// ─────────────────────────────────────────────
// PATCH /api/listings/:id/sold
// Protected: Quick toggle status to "sold"
// ─────────────────────────────────────────────
router.patch("/:id/sold", authMiddleware, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found." });

    if (listing.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized." });
    }

    listing.status = listing.status === "sold" ? "available" : "sold";
    await listing.save();

    res.status(200).json({ message: `Listing marked as ${listing.status}.`, status: listing.status });
  } catch (error) {
    console.error("PATCH /:id/sold error:", error.message);
    res.status(500).json({ message: "Server error updating status." });
  }
});

module.exports = router;
