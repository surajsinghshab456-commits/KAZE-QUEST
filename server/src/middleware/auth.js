import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not configured.");
  }
  return secret;
}

export function signToken(payload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "14d" });
}

export async function protect(req, res, next) {
  try {
    let token = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    }

    if (!token) {
      return res.status(401).json({ error: "Unauthorized. Missing authentication token." });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded || typeof decoded.userId !== "string") {
      return res.status(401).json({ error: "Unauthorized. Invalid token payload." });
    }

    const user = await User.findById(decoded.userId).select("_id username");
    if (!user) {
      return res.status(401).json({ error: "Unauthorized. Hunter account not found." });
    }

    req.userId = user._id.toString();
    req.username = user.username;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError" || err.name === "JsonWebTokenError") {
      return res.status(401).json({ error: "Unauthorized. Token expired or invalid." });
    }
    next(err);
  }
}
