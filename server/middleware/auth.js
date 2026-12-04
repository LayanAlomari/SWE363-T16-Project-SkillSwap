const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Creates an error with an HTTP status code; errorHandler sends it as { success, data, message }
const httpError = (statusCode, message) => Object.assign(new Error(message), { statusCode });

// protect: allows the request only if the user sent a valid token
const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw httpError(401, "Please log in to continue.");
  }

  let decoded;
  try {
    decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
  } catch {
    throw httpError(401, "Invalid or expired token.");
  }

  const user = await User.findById(decoded.id).select("-password");
  if (!user) {
    throw httpError(401, "User no longer exists.");
  }
  if (user.status === "Suspended") {
    throw httpError(403, "Your account has been suspended.");
  }

  req.user = user;
  next();
};

// adminOnly: use after protect, allows admins only
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  throw httpError(403, "Access denied. Admins only.");
};

module.exports = { protect, adminOnly, httpError };