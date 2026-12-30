import { Router } from "express";
import { upload } from "../config/cloudinary.js";
import {
  getAllUsers,
  updateProfilePhoto,
} from "../controllers/user.controller.js";
const router = Router();

router.get("/", getAllUsers);
router.put("/profile", upload.single("thumbnail"), updateProfilePhoto);
export default router;
