import { Router } from "express";
import { createReview } from "../controllers/review.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", authenticateToken, createReview);

export default router;