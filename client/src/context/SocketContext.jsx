import { createContext, useContext, useState, useEffect } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";
import { api } from "../services/api";

const SocketContext = createContext(null);
const API_URL = "http://localhost:3000";

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isJoined, setIsJoined] = useState(false);
  const [seen, setSeen] = useState({});
  const [onlineUser, setOnlineUsers] = useState([]);

  const { isAuthenticated, user, setAllUsers, setRoomMember } = useAuth();

  // 1. Connect to Socket.IO when user logs in
  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      return;
    }

    const newSocket = io(API_URL, {
      query: { userId: user.id },
      withCredentials: true,
    });

    newSocket.on("connect", () => {
      setSocket(newSocket);
    });

    newSocket.on("getOnlineUsers", (users) => {
      setOnlineUsers(users);
    });

    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [isAuthenticated, user?.id]);

  // 2. Listen for incoming messages and update unread counts
  useEffect(() => {
    if (!socket) return;

    const handleIncomingMessage = (newMessage) => {
      const chatId = newMessage.roomId || newMessage.senderId;

      let isCurrentChat = false;
      if (selectedUser?.id) {
        if (newMessage.roomId) {
          isCurrentChat = newMessage.roomId === selectedUser.id;
        } else {
          isCurrentChat = newMessage.senderId === selectedUser.id;
        }
      }

      if (isCurrentChat) {
        setMessages((prev) => {
          const alreadyExists = prev.some((msg) => msg.id === newMessage.id);
          if (alreadyExists) return prev;
          return [...prev, newMessage];
        });

        setSeen((prev) => ({
          ...prev,
          [chatId]: { isSeen: true, count: 0 },
        }));

        const readUrl = newMessage.roomId
          ? `/api/messages/read-room/${newMessage.roomId}`
          : `/api/messages/read/${newMessage.senderId}`;

        api.patch(readUrl).catch((err) => {
          console.log("Mark read error:", err?.response?.data);
        });
      } else if (chatId && newMessage.senderId !== user?.id) {
        setSeen((prev) => ({
          ...prev,
          [chatId]: {
            isSeen: false,
            count: (prev[chatId]?.count || 0) + 1,
          },
        }));
      }
    };

    socket.on("sendMessage", handleIncomingMessage);

    return () => {
      socket.off("sendMessage", handleIncomingMessage);
    };
  }, [selectedUser?.id, socket, user?.id]);

  // 3. Load saved unread counts from the database on page refresh
  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    async function fetchUnread() {
      try {
        const res = await api.get("/api/messages/unread");
        setSeen(res?.data?.data || {});
      } catch (error) {
        console.log("Unread fetch error:", error?.response?.data);
      }
    }

    fetchUnread();
  }, [isAuthenticated, user?.id]);

  // 4. Mark chat or room as read in the database when opened
  useEffect(() => {
    if (!selectedUser?.id) return;

    const url = selectedUser.isGroup
      ? `/api/messages/read-room/${selectedUser.id}`
      : `/api/messages/read/${selectedUser.id}`;

    api.patch(url).catch((err) => {
      console.log("Mark read error:", err?.response?.data);
    });
  }, [selectedUser?.id, selectedUser?.isGroup]);

  // 5. Update group member list when new members are added
  useEffect(() => {
    if (!socket) return;

    const handleRoomMembersUpdated = (data) => {
      if (selectedUser?.id === data.roomId) {
        setRoomMember(data.members);
        const amIMember = data.members.some((m) => m.userId === user?.id);
        setIsJoined(amIMember);
      }
    };

    socket.on("roomMembersUpdated", handleRoomMembersUpdated);

    return () => {
      socket.off("roomMembersUpdated", handleRoomMembersUpdated);
    };
  }, [socket, selectedUser?.id, setRoomMember, user?.id]);

  // 6. Add newly registered users to the sidebar list
  useEffect(() => {
    if (!socket) return;

    const handleNewUser = (newUser) => {
      if (user?.id === newUser?.id) return;
      setAllUsers((prev) => {
        const exists = prev.some((u) => u.id === newUser?.id);
        if (exists) return prev;
        return [...prev, newUser];
      });
    };

    socket.on("newUser", handleNewUser);

    return () => {
      socket.off("newUser", handleNewUser);
    };
  }, [socket, user?.id, setAllUsers]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineUser,
        messages,
        setMessages,
        onSelectUser: setSelectedUser,
        selectedUser,
        isJoined,
        setIsJoined,
        setSeen,
        seen,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  return useContext(SocketContext);
};
