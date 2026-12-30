import { api } from "../services/api";
import MessageList from "./MessageList";
import userImage from "../assets/Images/user.jpeg";
import MessageFooter from "./MessageFooter";
import { useSocket } from "../context/SocketContext";
import { useAuth } from "../context/AuthContext";
import { useUtility } from "../context/UtilityContext";

export default function ChatMessageContainer({
  isGroupSelected,
  setIsOpen,
  onOpenMembers,
}) {
  const { selectedUser, socket, setIsJoined, isJoined } = useSocket();
  const { user, users, roomMember, setRoomMember } = useAuth();
  const { onSetChatOpened, isChatOpend } = useUtility();

  const activeChatUser = !isGroupSelected
    ? users?.find((u) => u.id === selectedUser?.id) || selectedUser
    : selectedUser;

  const handleJoinRoom = async () => {
    if (!isGroupSelected || !selectedUser) {
      setIsJoined(false);
      return;
    }
    try {
      await api.post(`/api/room/${selectedUser?.id}/join`);
      socket.emit("joinRoom", selectedUser?.id);
      setIsJoined(true);
    } catch (error) {
      console.log(error?.response?.data);
      setIsJoined(false);
    }
  };

  const handleLeaveRoom = async () => {
    try {
      await api.delete(`/api/room/${selectedUser?.id}/leave`);
      socket.emit("leave", selectedUser?.id);
      setIsJoined(false);
      setRoomMember((prev) => prev.filter((m) => m.userId !== user?.id));
    } catch (error) {
      console.log(error?.response?.data);
    }
  };

  return (
    <>
      {selectedUser && (
        <section
          className={`message-container-for-all rigth-section ${
            isChatOpend ? "show-mobile-chat" : "hide-mobile-chat"
          }`}
        >
          <section className="message-header justify-content-between">
            <div className="d-flex align-items-start gap-2">
              <button
                type="button"
                className="mobile-back-btn"
                aria-label="Back to chats"
                onClick={() => {
                  onSetChatOpened(false);
                }}
              >
                <i className="fa-solid fa-arrow-left"></i>
              </button>
              <img src={activeChatUser?.thumbnail || userImage} alt="" />

              {/* Tapping group info opens the members drawer on mobile/tablet */}
              <div
                onClick={() => {
                  if (isGroupSelected) onOpenMembers?.();
                }}
                style={{ cursor: isGroupSelected ? "pointer" : "default" }}
              >
                <p>
                  {activeChatUser?.name
                    ? activeChatUser?.name
                    : "UX/UI Design Team"}
                </p>
                {isGroupSelected && (
                  <span className="members-trigger-text">
                    {roomMember?.length || 0} members{" "}
                    <i className="fa-solid fa-chevron-right d-xl-none ms-1"></i>
                  </span>
                )}
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              {isGroupSelected && isJoined && (
                <button
                  type="button"
                  className="btn btn-teal mobile-add-member-btn"
                  onClick={() => setIsOpen(true)}
                >
                  <i className="fa-solid fa-user-plus"></i>
                </button>
              )}

              <button
                className={`btn btn-${isJoined ? "outline-danger" : "primary"} ${
                  isGroupSelected || "d-none"
                }`}
                onClick={isJoined ? handleLeaveRoom : handleJoinRoom}
              >
                {isJoined ? "leave" : "Join"}
              </button>
            </div>
          </section>

          <MessageList
            isJoined={isJoined}
            isGroupSelected={isGroupSelected}
            selectedUser={activeChatUser}
          />
          <MessageFooter
            isJoined={isJoined}
            isGroupSelected={isGroupSelected}
            selectedUser={activeChatUser}
          />
        </section>
      )}
    </>
  );
}
