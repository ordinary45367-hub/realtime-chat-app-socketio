import { useState } from "react";
import ChatListContainer from "../components/ChatListContainer";
import ChatMessageContainer from "../components/ChatMessageContainer";
import ChatListItem from "../components/ChatListItem";
import AddMember from "../components/AddMember";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";

function HomePgae() {
  const [isGroupSelected, setIsGroupSelected] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isMembersOpen, setIsMembersOpen] = useState(false);
  const { roomMember } = useAuth();
  const { selectedUser } = useSocket();

  const member = Array.isArray(roomMember)
    ? roomMember.map((m) => m?.user).filter(Boolean)
    : [];

  function addMember() {
    setIsMembersOpen(false); // Close drawer before opening AddMember modal
    setIsOpen(true);
  }

  return (
    <section className="all d-flex w-100">
      <ChatListContainer
        onSelectGroup={setIsGroupSelected}
        isGroupSelected={isGroupSelected}
      />

      <ChatMessageContainer
        onSelectGroup={setIsGroupSelected}
        isGroupSelected={isGroupSelected}
        setIsOpen={setIsOpen}
        onOpenMembers={() => setIsMembersOpen(true)}
      />

      <AddMember isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* Mobile/Tablet Backdrop */}
      {isGroupSelected && selectedUser && isMembersOpen && (
        <div
          className="members-backdrop"
          onClick={() => setIsMembersOpen(false)}
        />
      )}

      {isGroupSelected && selectedUser && (
        <aside className={`members-section ${isMembersOpen ? "open" : ""}`}>
          <div className="members-header d-flex align-items-center justify-content-between">
            <h6>Members ({member.length})</h6>
            <button
              type="button"
              className="members-close-btn"
              aria-label="Close members list"
              onClick={() => setIsMembersOpen(false)}
            >
              &times;
            </button>
          </div>

          <ChatListItem
            users={member}
            isMemberList={true}
            onSelectGroup={(val) => {
              setIsGroupSelected(val);
              setIsMembersOpen(false);
            }}
          />

          <div className="members-actions">
            <button className="btn btn-teal w-100" onClick={addMember}>
              Add Member
            </button>
            <button className="btn btn-soft-outline w-100">Leave Group</button>
          </div>
        </aside>
      )}
    </section>
  );
}

export default HomePgae;
