import { Router } from "express";
import {
  completeQuest,
  createQuest,
  deleteQuest,
  generateQuests,
  getQuests,
  updateQuest,
} from "../controllers/quest.controller.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);
router.get("/", getQuests);
router.post("/", createQuest);
router.post("/generate", generateQuests);
router.patch("/:id", updateQuest);
router.post("/:id/complete", completeQuest);
router.delete("/:id", deleteQuest);

export default router;
