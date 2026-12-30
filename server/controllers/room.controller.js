import crypto from "crypto";
import { prisma } from "../config/prisma.js";
import { io, getRecieverId } from "../config/socket.js";

export const getAllRomms = async (req, res) => {
  try {
    const room = await prisma.room.findMany();

    return res.status(200).json({ success: true, room });
  } catch (error) {
    console.error("Error in sendMessage:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const joinRoom = async (req, res) => {
  try {
    const roomId = req.params.id;
    const userId = req?.user?.id;

    if (!userId || !roomId) {
      return res
        .status(400)
        .json({ success: false, message: "User ID and Room ID are required" });
    }

    const room = await prisma.room.findUnique({
      where: { id: roomId },
      select: { name: true },
    });
    if (!room) {
      return res
        .status(404)
        .json({ success: false, message: "Room not found" });
    }

    // 1. Check if the user is already a member
    const existingMember = await prisma.roomMember.findUnique({
      where: {
        userId_roomId: { userId, roomId },
      },
    });

    if (existingMember) {
      return res
        .status(200)
        .json({ success: true, member: existingMember, room });
    }

    // 2. Retrieve the user's name by their ID
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });
    const userName = currentUser?.name || "A user";

    // 3. Create membership & emit join notification
    const member = await prisma.roomMember.create({
      data: {
        userId,
        roomId,
      },
    });
    const notificationPayload = {
      id: crypto.randomUUID(),
      receiverId: null,
      roomId,
      senderId: null,
      name: "Chatbot",
      isSystem: true,
      createdAt: new Date().toISOString(),
    };
    const senderSocketId = getRecieverId(userId);
    io.to(senderSocketId).emit("notification", {
      ...notificationPayload,
      text: ` welcome to ${room?.name} `,
    });
    io.to(roomId)
      .except(senderSocketId)
      .emit("notification", {
        ...notificationPayload,
        text: `${userName} joined the room`,
      });

    return res.status(200).json({ success: true, member, room });
  } catch (error) {
    console.error("Error in joinRoom:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const getRoomMembers = async (req, res) => {
  try {
    const { roomId } = req.params;

    const roomMembers = await prisma.roomMember.findMany({
      where: roomId ? { roomId } : undefined,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            thumbnail: true,
          },
        },
        room: true,
      },
    });

    return res.status(200).json({
      success: true,
      count: roomMembers.length,
      data: roomMembers,
    });
  } catch (error) {
    console.error("Error fetching room members:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch room members",
      error: error.message,
    });
  }
};

export const leaveRoom = async (req, res) => {
  try {
    const roomId = req.params.id;
    const userId = req?.user?.id;

    if (!userId || !roomId) {
      return res
        .status(400)
        .json({ success: false, message: "User ID and Room ID are required" });
    }

    await prisma.roomMember.delete({
      where: {
        userId_roomId: { userId, roomId },
      },
    });

    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });
    const userName = currentUser?.name || "A user";

    // 3. Notify remaining members in the room
    const senderSocketId = getRecieverId(userId);
    const notificationPayload = {
      id: crypto.randomUUID(),
      receiverId: null,
      roomId,
      senderId: userId,
      name: "Chatbot",
      text: `${userName} left the room`,
      isSystem: true,
      createdAt: new Date().toISOString(),
    };

    if (senderSocketId) {
      io.to(roomId)
        .except(senderSocketId)
        .emit("notification", notificationPayload);
    } else {
      io.to(roomId).emit("notification", notificationPayload);
    }

    return res
      .status(200)
      .json({ success: true, message: "Left room successfully" });
  } catch (error) {
    console.error("Error in leaveRoom:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

// POST /api/room/members/:roomId
export const addRoomMembers = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { userIds } = req.body;

    if (!roomId || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "roomId and a non-empty userIds array are required",
      });
    }

    await prisma.roomMember.createMany({
      data: userIds.map((userId) => ({
        roomId,
        userId,
      })),
      skipDuplicates: true,
    });

    const updatedMembers = await prisma.roomMember.findMany({
      where: { roomId },
      include: {
        user: {
          select: { id: true, name: true, email: true, thumbnail: true },
        },
      },
    });

    // 1. Join every newly added online user's socket instance to the room immediately
    for (const addedUserId of userIds) {
      const targetSocketId = getRecieverId(addedUserId);
      if (targetSocketId) {
        const targetSocket = io.sockets.sockets.get(targetSocketId);
        if (targetSocket) {
          targetSocket.join(roomId);
        }
      }
    }

    // 2. Broadcast updated member list to everyone in the room (including newly added users)
    io.to(roomId).emit("roomMembersUpdated", {
      roomId,
      members: updatedMembers,
    });

    return res.status(201).json({
      success: true,
      message: "Members added successfully",
      data: updatedMembers,
    });
  } catch (error) {
    console.error("addRoomMembers error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to add members",
    });
  }
};
