import { Router } from "express";
import {
  approveMentorProfile,
  getPendingMentorProfiles,
  rejectMentorProfile,
} from "../controllers/admin.controller.js";
import { authenticateToken, requireRole } from "../middleware/auth.middleware.js";

const router = Router();

router.get(
  "/mentor-profiles/pending",
  authenticateToken,
  requireRole("admin"),
  getPendingMentorProfiles
);

router.patch(
  "/mentor-profiles/:id/approve",
  authenticateToken,
  requireRole("admin"),
  approveMentorProfile
);

router.patch(
  "/mentor-profiles/:id/reject",
  authenticateToken,
  requireRole("admin"),
  rejectMentorProfile
);

export default router;