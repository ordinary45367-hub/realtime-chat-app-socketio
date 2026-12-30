import { useEffect, useRef } from "react";
import { useSocket } from "../context/SocketContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import userImage from "../assets/Images/user.jpeg";

function MessageList({ isGroupSelected }) {
  const { selectedUser, messages, setMessages, setSeen } = useSocket();
  const { user, users, roomMember } = useAuth();

  const messageContainer = useRef(null);

  useEffect(() => {
    if (!selectedUser?.id) return;

    const fetchMessages = async () => {
      try {
        const res = await api.get(
          `/api/messages/${selectedUser.id}?isGroup=${isGroupSelected}`,
        );

        setMessages(res?.data?.messages || []);

        setSeen((prev) => ({
          ...prev,
          [selectedUser.id]: {
            isSeen: true,
            count: 0,
          },
        }));
      } catch (error) {
        console.log(error?.response?.data);
      }
    };

    fetchMessages();
  }, [selectedUser?.id, isGroupSelected, setMessages, setSeen]);

  useEffect(() => {
    messageContainer.current?.scrollTo({
      top: messageContainer.current?.scrollHeight,
      left: 0,
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <section className="overflow-auto no-scroll-bar" ref={messageContainer}>
      {messages.map((message) => {
        const isSenderUser = user?.id === message?.senderId;

        // Look up the sender from live AuthContext state so profile updates reflect immediately
        const liveSender = users?.find((u) => u.id === message?.senderId);
        const memberName = roomMember?.find(
          (member) => member?.userId === message?.senderId,
        );

        const otherSender = isGroupSelected
          ? liveSender?.name || memberName?.user?.name
          : liveSender?.name || selectedUser?.name;

        const avatarSrc = isSenderUser
          ? user?.thumbnail || userImage
          : liveSender?.thumbnail ||
            memberName?.user?.thumbnail ||
            selectedUser?.thumbnail ||
            userImage;

        return (
          <div
            key={message?.id}
            className={`message-list d-flex justify-content-${isSenderUser ? "end" : "start"}`}
          >
            <div>
              <img src={avatarSrc} alt="" />
              <div className="message-list-text">
                <span>
                  {isSenderUser
                    ? user?.name
                    : message?.name || otherSender || "Marcus Vance"}
                </span>

                {message?.image && (
                  <img
                    src={message.image}
                    alt="attachment"
                    className="chat-message-image"
                  />
                )}

                {message?.text && <p>{message.text}</p>}
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export default MessageList;
