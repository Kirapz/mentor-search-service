import { Router } from "express";
import {
  createComplaint,
  getAllComplaints,
  getMyComplaints,
  updateComplaintStatus,
} from "../controllers/complaint.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", authenticateToken, createComplaint);
router.get("/me", authenticateToken, getMyComplaints);
router.get("/admin", authenticateToken, getAllComplaints);
router.patch("/:id/status", authenticateToken, updateComplaintStatus);

export default router;