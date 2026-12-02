import { Router } from "express";
import {
  getAchievements,
  getProfile,
  updateProfile,
} from "../controllers/user.controller.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);
router.get("/profile", getProfile);
router.patch("/profile", updateProfile);
router.get("/achievements", getAchievements);

export default router;
