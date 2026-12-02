import { Router } from "express";
import { getAnalytics, getLeaderboard } from "../controllers/study.controller.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.get("/analytics", protect, getAnalytics);
router.get("/leaderboard", protect, getLeaderboard);

export default router;
