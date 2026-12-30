import { prisma } from "../config/prisma.js";
import { getRecieverId, io } from "../config/socket.js";
import { uploadToCloudinary } from "../config/cloudinary.js";

export const sendMessage = async (req, res) => {
  try {
    const { id, text } = req.body;
    const isGroup = req.query.isGroup === "true";

    // Allow sending if either text or an image file is provided
    if ((!text?.trim() && !req.file) || !id) {
      return res.status(400).json({
        success: false,
        message: "Text or image and receiverId are required",
      });
    }

    let imageUrl = null;
    if (req.file) {
      imageUrl = await uploadToCloudinary(req.file.buffer, "telechat/messages");
    }

    const userId = req?.user?.id;
    const newMessage = await prisma.messages.create({
      data: {
        text: text?.trim() || "",
        image: imageUrl,
        senderId: userId,
        receiverId: isGroup ? null : id,
        roomId: isGroup ? id : null,
      },
    });

    if (isGroup) {
      io.to(id).emit("sendMessage", newMessage);
    } else {
      const recieverSocketId = getRecieverId(id);
      if (recieverSocketId) {
        io.to(recieverSocketId).emit("sendMessage", newMessage);
      }
    }

    return res.status(201).json({ success: true, message: newMessage });
  } catch (error) {
    console.error("Error in sendMessage:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const getMessageById = async (req, res) => {
  try {
    const selectedUserId = req.params.id;
    const isGroup = req.query.isGroup === "true";
    const messages = await prisma.messages.findMany({
      where: isGroup
        ? { roomId: selectedUserId }
        : {
            OR: [
              { senderId: req?.user?.id, receiverId: selectedUserId },
              { senderId: selectedUserId, receiverId: req?.user?.id },
            ],
          },
      orderBy: {
        createdAt: "asc",
      },
    });
    return res.status(200).json({ success: true, messages, isGroup });
  } catch (error) {
    console.error("Error in getMessageById:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

// GET /api/messages/unread
export const getUnreadCounts = async (req, res) => {
  try {
    const userId = req.user.id;
    const seenMap = {};

    // 1. Direct 1-on-1 unread counts (keyed by senderId)
    const directGrouped = await prisma.messages.groupBy({
      by: ["senderId"],
      where: {
        receiverId: userId,
        roomId: null,
        isRead: false,
      },
      _count: { id: true },
    });

    for (const item of directGrouped) {
      seenMap[item.senderId] = { isSeen: false, count: item._count.id };
    }

    // 2. Group room unread counts (keyed by roomId)
    const memberships = await prisma.roomMember.findMany({
      where: { userId },
      select: { roomId: true, lastReadAt: true },
    });

    for (const m of memberships) {
      const roomUnreadCount = await prisma.messages.count({
        where: {
          roomId: m.roomId,
          senderId: { not: userId },
          createdAt: { gt: m.lastReadAt },
        },
      });

      if (roomUnreadCount > 0) {
        seenMap[m.roomId] = { isSeen: false, count: roomUnreadCount };
      }
    }

    return res.status(200).json({ data: seenMap });
  } catch (error) {
    console.error("getUnreadCounts error:", error);
    return res.status(500).json({ message: "Failed to fetch unread counts" });
  }
};

// PATCH /api/messages/read/:senderId
export const markMessagesAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const { senderId } = req.params;

    await prisma.messages.updateMany({
      where: {
        senderId,
        receiverId: userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return res.status(200).json({ message: "Messages marked as read" });
  } catch (error) {
    console.error("markMessagesAsRead error:", error);
    return res.status(500).json({ message: "Failed to mark messages as read" });
  }
};

// PATCH /api/messages/read-room/:roomId
export const markRoomAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const { roomId } = req.params;

    await prisma.roomMember.updateMany({
      where: { roomId, userId },
      data: { lastReadAt: new Date() },
    });

    return res.status(200).json({ message: "Room marked as read" });
  } catch (error) {
    console.error("markRoomAsRead error:", error);
    return res.status(500).json({ message: "Failed to mark room as read" });
  }
};
