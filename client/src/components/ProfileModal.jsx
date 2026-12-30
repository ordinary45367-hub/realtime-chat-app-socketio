import { useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import userImage from "../assets/Images/user.jpeg";
import "./Style.css";

function ProfileModal({ isOpen, onClose }) {
  const { user, setUser, setAllUsers, setRoomMember } = useAuth();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  function handleFileChange(e) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setErrorMsg("");
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  function handleClose() {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setErrorMsg("");
    onClose();
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!file || isSaving) return;

    try {
      setIsSaving(true);
      setErrorMsg("");

      const formData = new FormData();
      formData.append("thumbnail", file);

      const res = await api.put("/api/users/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const updatedUser = res?.data?.user || res?.data?.data;
      const newThumbnail = updatedUser?.thumbnail || res?.data?.thumbnail;

      if (newThumbnail) {
        setUser?.((prev) => ({
          ...prev,
          ...(updatedUser || {}),
          thumbnail: newThumbnail,
        }));

        setAllUsers?.((prev) =>
          prev.map((u) =>
            u.id === user?.id ? { ...u, thumbnail: newThumbnail } : u,
          ),
        );

        setRoomMember?.((prev) =>
          prev.map((m) =>
            m.userId === user?.id
              ? { ...m, user: { ...m.user, thumbnail: newThumbnail } }
              : m,
          ),
        );
      }

      handleClose();
    } catch (error) {
      setErrorMsg(
        error?.response?.data?.message || "Failed to update profile photo.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const currentAvatar = preview || user?.thumbnail || userImage;

  return (
    <div className="add-modal-overlay" onClick={handleClose}>
      <div
        className="add-modal profile-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="add-modal-title m-0">My Profile</h2>
          <button
            type="button"
            className="members-close-btn d-inline-flex"
            onClick={handleClose}
            aria-label="Close profile"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSave} className="profile-form">
          <div
            className="profile-avatar-wrapper"
            onClick={() => fileInputRef.current?.click()}
            style={{ cursor: "pointer" }}
            title="Click to change profile photo"
          >
            <img src={currentAvatar} alt={user?.name || "Profile"} />
            <button
              type="button"
              className="profile-camera-btn"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              title="Change photo"
            >
              <i className="fa-solid fa-camera"></i>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleFileChange}
          />

          <div className="profile-info-block">
            <h6>{user?.name || "User"}</h6>
            {user?.email && <span>{user.email}</span>}
          </div>

          {errorMsg && <p className="profile-error">{errorMsg}</p>}

          <div className="add-modal-footer w-100 mt-3">
            <button type="button" className="btn-cancel" onClick={handleClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-next"
              disabled={!file || isSaving}
            >
              {isSaving ? "Saving..." : "Save Photo"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfileModal;
