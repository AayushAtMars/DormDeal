/**
 * adminMiddleware — must be used AFTER authMiddleware.
 * Checks that req.user.role === "admin".
 * Usage: router.get("/users", authMiddleware, adminMiddleware, handler)
 */
const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required." });
  }
  next();
};

module.exports = adminMiddleware;
