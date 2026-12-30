import { useEffect, useState } from "react";
import { useSocket } from "../context/SocketContext";
import { useAuth } from "../context/AuthContext";
import { useUtility } from "../context/UtilityContext";
import { api } from "../services/api";
import userImage from "../assets/Images/user.jpeg";
import "./Style.css";

function ChatListItem({
  users,
  isGroupSelected,
  isMemberList = false,
  onSelectGroup,
}) {
  const { onlineUser, onSelectUser, selectedUser, setIsJoined, socket, seen } =
    useSocket();
  const { user, setRoomMember } = useAuth();
  const [room, setRoom] = useState([]);
  const { onSetChatOpened } = useUtility();

  useEffect(() => {
    if (!selectedUser?.id || !isGroupSelected || isMemberList) return;

    async function fetchRoomMembers() {
      try {
        const res = await api.get(`/api/room/members/${selectedUser.id}`);
        const isMember = res?.data?.data?.some(
          (member) => member?.userId === user?.id,
        );
        setRoomMember(res?.data?.data || []);
        setIsJoined(Boolean(isMember));
      } catch (error) {
        console.log(error?.response?.data);
      }
    }
    fetchRoomMembers();
  }, [
    selectedUser?.id,
    isGroupSelected,
    isMemberList,
    setIsJoined,
    setRoomMember,
    user?.id,
  ]);

  useEffect(() => {
    if (isMemberList) return;

    async function fetchRooms() {
      try {
        const res = await api.get("/api/room");
        setRoom(res?.data?.room || []);
      } catch (error) {
        console.log(error?.response?.data);
      }
    }
    fetchRooms();
  }, [isMemberList]);

  const selected = isGroupSelected ? room : users;
  function handleClick(item) {
    console.log(item?.id);

    onSetChatOpened?.(true);
    if (isMemberList) {
      if (item?.id === user?.id) return; // Optional: don't open a chat with yourself
      onSelectGroup?.(false); // Switch from Group mode to 1-on-1 User mode
      onSelectUser({ ...item, isGroup: false });
      return;
    }
    onSelectUser({ ...item, isGroup: isGroupSelected });
    if (isGroupSelected && socket) {
      socket.emit("joinRoom", item?.id);
    }
  }

  return (
    <section className="chatListItem">
      {selected?.map((item) => {
        const isOnline = !isGroupSelected && onlineUser?.includes(item?.id);
        const unreadCount = seen?.[item?.id]?.count || 0;

        return (
          <div
            className="chat-row"
            onClick={() => {
              handleClick(item);
            }}
            key={item?.id}
          >
            <img src={item?.thumbnail ? item?.thumbnail : userImage} alt="" />
            <span className={isOnline ? "online-user" : ""}></span>
            <div className="chat-info">
              <p>{item?.name}</p>
              {!isMemberList && <span>Can you check this Draft</span>}
            </div>
            {unreadCount > 0 && (
              <span className="unread-badge">{unreadCount}</span>
            )}
          </div>
        );
      })}
    </section>
  );
}

export default ChatListItem;
