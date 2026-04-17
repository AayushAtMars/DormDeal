const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * authMiddleware — verifies JWT from Authorization header.
 * Attaches the decoded user object to req.user.
 * Usage: router.get("/me", authMiddleware, handler)
 */
const authMiddleware = async (req, res, next) => {
  try {
    // Expect: "Authorization: Bearer <token>"
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided. Access denied." });
    }

    const token = authHeader.split(" ")[1];

    // Verify the token signature and expiry
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch fresh user data (so deactivated accounts are caught)
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "User not found." });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "Your account has been deactivated." });
    }

    req.user = user; // attach to request
    next();
  } catch (error) {
    console.error("Auth middleware error:", error.message);
    return res.status(401).json({ message: "Invalid or expired token." });
  }
};

module.exports = authMiddleware;
