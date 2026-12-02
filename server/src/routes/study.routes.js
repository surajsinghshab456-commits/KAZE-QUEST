import { Router } from "express";
import {
  completeStudySession,
  getStudySessions,
} from "../controllers/study.controller.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);
router.get("/", getStudySessions);
router.post("/complete", completeStudySession);

export default router;
