const jwt = require("jsonwebtoken");

/**
 * Simple JWT auth. For the hackathon MVP this is intentionally lightweight:
 * if no token is present we still let the request through as "guest",
 * but routes that need a user (create request, offer help, etc.) will
 * reject if req.user is missing. This keeps the demo flow easy to test.
 */
function attachUser(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev_secret_change_me");
    req.user = decoded;
  } catch (err) {
    req.user = null;
  }
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Please log in to continue." });
  }
  next();
}

module.exports = { attachUser, requireAuth };
