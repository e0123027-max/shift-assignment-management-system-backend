import jwt from "jsonwebtoken";
import User from "../models/user.js";

// Verify JWT and attach user to req.user
export const protect = async (req, res, next) => {
  try {
    let token;

    // Look for token in the Authorization header: "Bearer <token>"
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    // Verify and decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user (without password) and attach to request
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("AUTH MIDDLEWARE ERROR:", error.message);
    return res.status(401).json({ message: "Not authorized, token invalid" });
  }
};

// Allow only MANAGER role through
export const managerOnly = (req, res, next) => {
  if (req.user && req.user.role === "MANAGER") {
    return next();
  }
  return res.status(403).json({ message: "Manager access required" });
};