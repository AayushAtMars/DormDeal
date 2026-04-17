require("dotenv").config(); // Load .env variables first

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// ── Route imports ──────────────────────────────
const authRoutes = require("./routes/auth");
const listingRoutes = require("./routes/listings");
const adminRoutes   = require("./routes/admin");

// ── Connect to MongoDB ─────────────────────────
connectDB();

// ── Express app setup ─────────────────────────
const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*", // Set CORS_ORIGIN env var in production (e.g. your Netlify URL)
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());                          // Parse JSON bodies
app.use(express.urlencoded({ extended: true }));  // Parse URL-encoded bodies

// ── API Routes ────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/admin",    adminRoutes);

// ── Health check route ────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "DormDeal API is running ✅" });
});

// ── 404 handler ───────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

// ── Global error handler ──────────────────────
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  res.status(500).json({ message: "Internal server error." });
});

// ── Start server ──────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 DormDeal server running on port ${PORT}`);
});
