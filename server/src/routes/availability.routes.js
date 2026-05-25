import { Router } from "express";
import {
  createMyAvailabilitySlot,
  deleteMyAvailabilitySlot,
  getMyAvailabilitySlots,
} from "../controllers/availability.controller.js";
import { authenticateToken, requireRole } from "../middleware/auth.middleware.js";

const router = Router();

router.get(
  "/me",
  authenticateToken,
  requireRole("mentor"),
  getMyAvailabilitySlots
);

router.post(
  "/me",
  authenticateToken,
  requireRole("mentor"),
  createMyAvailabilitySlot
);

router.delete(
  "/me/:id",
  authenticateToken,
  requireRole("mentor"),
  deleteMyAvailabilitySlot
);

export default router;