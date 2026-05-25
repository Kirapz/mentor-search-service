import { Router } from "express";
import {
  completeSession,
  getMySessions,
} from "../controllers/session.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/me", authenticateToken, getMySessions);
router.patch("/:id/complete", authenticateToken, completeSession);

export default router;