const mongoose = require("mongoose");

/**
 * Listing Schema — matches the exact field names from product.md
 */
const listingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["books", "electronics", "furniture", "clothing", "cycles", "other"],
    },
    images: {
      type: [String], // Array of Cloudinary URLs
      default: [],
    },
    contactName: {
      type: String,
      required: [true, "Contact name is required"],
      trim: true,
    },
    contactPhone: {
      type: String,
      required: [true, "Contact phone is required"],
      trim: true,
    },
    contactEmail: {
      type: String,
      required: [true, "Contact email is required"],
      trim: true,
      lowercase: true,
    },
    hostelName: {
      type: String,
      required: [true, "Hostel name is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["available", "sold", "removed"],
      default: "available",
    },
    isApproved: {
      type: Boolean,
      default: true, // Auto-approve for now; admin can toggle off
    },
  },
  {
    timestamps: true, // adds createdAt + updatedAt
  }
);

// Index for fast text search (Phase 3)
listingSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("Listing", listingSchema);
