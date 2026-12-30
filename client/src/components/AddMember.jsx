import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { api } from "../services/api";
import "./Style.css";

function AddMember({ isOpen, setIsOpen }) {
  const [selectedUserId, setSelectedUserId] = useState([]);
  const [search, setSearch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { users, roomMember, setRoomMember } = useAuth();
  const { selectedUser } = useSocket();

  if (!isOpen) return null;

  function handleSelected(userId, isChecked) {
    if (isChecked) {
      setSelectedUserId((prev) =>
        prev.includes(userId) ? prev : [...prev, userId],
      );
    } else {
      setSelectedUserId((prev) => prev.filter((id) => id !== userId));
    }
  }

  async function handleAddMembers() {
    if (!selectedUser?.id || selectedUserId.length === 0 || isSubmitting)
      return;

    try {
      setIsSubmitting(true);
      const res = await api.post(`/api/room/members/${selectedUser.id}`, {
        userIds: selectedUserId,
      });

      if (res?.data?.success) {
        setRoomMember(res.data.data || []);
        setSelectedUserId([]);
        setSearch("");
        setIsOpen(false);
      }
    } catch (error) {
      console.error("Failed to add members:", error?.response?.data || error);
    } finally {
      setIsSubmitting(false);
    }
  }

  const filteredUsers = users?.filter((u) =>
    u?.name?.toLowerCase().includes(search.toLowerCase()),
  );

  const selectedUsers = users?.filter((u) => selectedUserId.includes(u?.id));

  return (
    <div className="add-modal-overlay" onClick={() => setIsOpen(false)}>
      <div className="add-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="add-modal-title">Add members</h2>

        {/* Selected User Chips */}
        {selectedUsers?.length > 0 && (
          <div className="selected-chips">
            {selectedUsers.map((u) => (
              <span className="member-chip" key={u.id}>
                {u.name}
                <button
                  type="button"
                  onClick={() => handleSelected(u.id, false)}
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Search Input */}
        <input
          type="text"
          className="member-search-input"
          placeholder="Search by name or username"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* User List */}
        <div className="member-list">
          {filteredUsers?.map((user) => {
            const isAlreadyMember = roomMember?.some(
              (member) => member?.userId === user?.id,
            );
            const isChecked =
              isAlreadyMember || selectedUserId.includes(user?.id);

            return (
              <label className="member-item" key={user?.id}>
                {user?.thumbnail ? (
                  <img
                    src={user.thumbnail}
                    alt=""
                    className="member-avatar"
                    style={{ objectFit: "cover" }}
                  />
                ) : (
                  <div className="member-avatar">
                    {user?.name?.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="member-details">
                  <span className="member-name">{user?.name}</span>
                  <span className="member-username">
                    {isAlreadyMember
                      ? "Already in group"
                      : `@${user?.name?.toLowerCase().replace(/\s+/g, "")}`}
                  </span>
                </div>

                <input
                  type="checkbox"
                  checked={isChecked}
                  disabled={isAlreadyMember}
                  onChange={(e) => handleSelected(user?.id, e.target.checked)}
                  className="member-checkbox"
                />
              </label>
            );
          })}
        </div>

        {/* Footer Buttons */}
        <div className="add-modal-footer">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => {
              setSelectedUserId([]);
              setIsOpen(false);
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-next"
            disabled={selectedUserId.length === 0 || isSubmitting}
            onClick={handleAddMembers}
          >
            {isSubmitting ? "Adding..." : `Next (${selectedUserId.length})`}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddMember;
