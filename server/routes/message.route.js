import { Router } from "express";
import { upload } from "../config/cloudinary.js";
import {
  sendMessage,
  getMessageById,
  getUnreadCounts,
  markMessagesAsRead,
  markRoomAsRead,
} from "../controllers/message.controller.js";

const router = Router();

router.post("/", upload.single("image"), sendMessage);
router.get("/unread", getUnreadCounts);
router.get("/:id", getMessageById);
router.patch("/read/:senderId", markMessagesAsRead);
router.patch("/read-room/:roomId", markRoomAsRead);

export default router;
