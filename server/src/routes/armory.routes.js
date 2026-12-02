import { Router } from "express";
import {
  buyWeapon,
  equipWeapon,
  getArmory,
} from "../controllers/armory.controller.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);
router.get("/", getArmory);
router.post("/buy", buyWeapon);
router.post("/equip", equipWeapon);

export default router;
