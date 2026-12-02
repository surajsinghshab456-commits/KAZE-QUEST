import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import mongoose from "mongoose";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import armoryRoutes from "./routes/armory.routes.js";
import authRoutes from "./routes/auth.routes.js";
import questRoutes from "./routes/quest.routes.js";
import studyRoutes from "./routes/study.routes.js";
import userRoutes from "./routes/user.routes.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());

  const allowedOrigins = new Set([
    "https://kazequest.vercel.app",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ]);
  if (process.env.FRONTEND_URL) {
    allowedOrigins.add(process.env.FRONTEND_URL.replace(/\/$/, ""));
  }

  app.use(
    cors({
      origin(origin, callback) {
        // Allow requests with no Origin header (curl, server-to-server, Postman)
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        return callback(new Error("CORS policy: Origin not allowed."));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  app.use(express.json({ limit: "100kb" }));

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many authentication requests. Please wait a moment." },
  });

  app.get("/api/health", (_req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    res.json({
      status: "ok",
      service: "kaze-quest-api",
      database: dbReady ? "connected" : "disconnected",
    });
  });

  app.use("/api/auth", authLimiter, authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/quests", questRoutes);
  app.use("/api/study-sessions", studyRoutes);
  app.use("/api/focus", studyRoutes);
  app.use("/api/armory", armoryRoutes);
  app.use("/api", analyticsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
