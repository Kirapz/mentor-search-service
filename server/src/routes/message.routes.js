import { Router } from "express";
import {
  getConversation,
  getMessageContacts,
  sendMessage,
} from "../controllers/message.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/contacts", authenticateToken, getMessageContacts);
router.get("/conversation/:userId", authenticateToken, getConversation);
router.post("/", authenticateToken, sendMessage);

export default router;