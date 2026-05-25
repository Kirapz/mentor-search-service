import { Router } from "express";
import {
  cancelBooking,
  confirmBooking,
  createBooking,
  getMyBookingsAsMentee,
  getMyBookingsAsMentor,
  rejectBooking,
} from "../controllers/booking.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", authenticateToken, createBooking);

router.get("/me/mentee", authenticateToken, getMyBookingsAsMentee);
router.get("/me/mentor", authenticateToken, getMyBookingsAsMentor);

router.patch("/:id/confirm", authenticateToken, confirmBooking);
router.patch("/:id/reject", authenticateToken, rejectBooking);
router.patch("/:id/cancel", authenticateToken, cancelBooking);

export default router;