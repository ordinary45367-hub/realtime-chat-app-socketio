import { Router } from "express";
import {
  getAllRomms,
  joinRoom,
  getRoomMembers,
  leaveRoom,
  addRoomMembers,
} from "../controllers/room.controller.js";
const router = Router();

router.get("/", getAllRomms);
router.get("/members/:roomId", getRoomMembers);
router.post("/members/:roomId", addRoomMembers);
router.post("/:id/join", joinRoom);

router.delete("/:id/leave", leaveRoom);

export default router;
