const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

// TODO: Make sure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET are set in .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * CloudinaryStorage — streams files directly to Cloudinary.
 * Images are stored in the "dormdeal/listings" folder.
 * Only jpeg, jpg, png, webp are allowed.
 */
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "dormdeal/listings",
    allowed_formats: ["jpeg", "jpg", "png", "webp"],
    transformation: [{ width: 800, quality: "auto", crop: "limit" }], // resize + compress
  },
});

/**
 * Multer middleware configured for Cloudinary.
 * Accepts field name "images", max 3 files, each ≤ 5MB.
 */
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, and WebP images are allowed."), false);
    }
  },
});

module.exports = { cloudinary, upload };
