import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { useUtility } from "../context/UtilityContext";
import Header from "./Header";
import NavigationBar from "./NavigationBar";
import Sidebar from "./Sidebar";
import ChatListItem from "./ChatListItem";

function ChatListContainer({ onSelectUser, onSelectGroup, isGroupSelected }) {
  const { users, user, setAllUsers, setRoomMember } = useAuth();
  const { socket } = useSocket();
  const { isChatOpend } = useUtility();

  useEffect(() => {
    if (!socket) return;

    function handleNewUser(newUser) {
      if (user?.id === newUser?.id) return;
      setAllUsers((prev) =>
        prev.some((u) => u.id === newUser?.id) ? prev : [...prev, newUser],
      );
    }

    function handleProfileUpdated({ userId, thumbnail }) {
      setAllUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, thumbnail } : u)),
      );

      setRoomMember((prev) =>
        prev.map((m) =>
          m.userId === userId ? { ...m, user: { ...m.user, thumbnail } } : m,
        ),
      );
    }

    socket.on("newUser", handleNewUser);
    socket.on("profileUpdated", handleProfileUpdated);

    return () => {
      socket.off("newUser", handleNewUser);
      socket.off("profileUpdated", handleProfileUpdated);
    };
  }, [socket, user?.id, setAllUsers, setRoomMember]);

  return (
    <>
      <Sidebar onSelectGroup={onSelectGroup} />

      <section className={`left-section ${isChatOpend && "hide"}`}>
        <Header />

        <NavigationBar
          onSelectGroup={onSelectGroup}
          isGroupSelected={isGroupSelected}
        />

        <ChatListItem
          users={users}
          isGroupSelected={isGroupSelected}
          onSelectUser={onSelectUser}
        />
      </section>
    </>
  );
}

export default ChatListContainer;
