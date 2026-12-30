import { prisma } from "../config/prisma.js";
import { uploadToCloudinary } from "../config/cloudinary.js";
import { getRecieverId, io } from "../config/socket.js";

export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: req.user?.id ? { id: { not: req?.user?.id } } : undefined,
      select: {
        id: true,
        name: true,
        email: true,
        thumbnail: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    res.status(200).json({ success: true, users });
  } catch (error) {
    console.error("Error in getAllUsers:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const updateProfilePhoto = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Please select an image file" });
    }

    const thumbnailUrl = await uploadToCloudinary(
      req.file.buffer,
      "telechat/profiles",
    );

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { thumbnail: thumbnailUrl },
      select: {
        id: true,
        name: true,
        email: true,
        thumbnail: true,
      },
    });

    // Notify all connected clients in real time
    io.emit("profileUpdated", {
      userId: updatedUser.id,
      thumbnail: updatedUser.thumbnail,
    });

    return res.status(200).json({
      success: true,
      user: updatedUser,
      thumbnail: thumbnailUrl,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to update profile image" });
  }
};
