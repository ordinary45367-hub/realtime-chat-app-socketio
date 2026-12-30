import express from "express";
import http from "http";
import { Server } from "socket.io";
import { prisma } from "./prisma.js";

export const app = express();
export const server = http.createServer(app);

export const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

export const socketOnlineUser = {};
export const getRecieverId = (id) => socketOnlineUser[id];

io.on("connection", async (socket) => {
  console.log("user Connected: ", socket.id);

  const userId = socket.handshake.query.userId;

  if (userId && userId !== "undefined") {
    socketOnlineUser[userId] = socket.id;

    // Automatically join all rooms this user belongs to for real-time messages & unread badges
    try {
      const memberships = await prisma.roomMember.findMany({
        where: { userId },
        select: { roomId: true },
      });

      memberships.forEach((m) => {
        socket.join(m.roomId);
      });
      console.log(`User ${userId} auto-joined ${memberships.length} rooms`);
    } catch (error) {
      console.error("Error auto-joining rooms:", error.message);
    }
  }

  io.emit("getOnlineUsers", Object.keys(socketOnlineUser));

  socket.on("joinRoom", (roomId) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room ${roomId}`);
  });

  socket.on("leaveRoom", (roomId) => {
    socket.leave(roomId);
  });

  socket.on("disconnect", () => {
    console.log("user disconnected: ", socket.id);

    if (userId) {
      delete socketOnlineUser[userId];
    }
    io.emit("getOnlineUsers", Object.keys(socketOnlineUser));
  });
});
