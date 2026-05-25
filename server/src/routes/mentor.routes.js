import { Router } from "express";
import {
  getApprovedMentors,
  getMentorById,
  getMyMentorProfile,
  updateMyMentorProfile,
} from "../controllers/mentor.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", getApprovedMentors);
router.get("/me/profile", authenticateToken, getMyMentorProfile);
router.patch("/me/profile", authenticateToken, updateMyMentorProfile);
router.get("/:id", getMentorById);

export default router;