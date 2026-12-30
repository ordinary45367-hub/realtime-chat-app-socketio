import { useRef, useState } from "react";
import { api } from "../services/api.js";
import { useSocket } from "../context/SocketContext";

function MessageFooter({ isGroupSelected }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const fileInputRef = useRef(null);

  const { selectedUser, setMessages, isJoined } = useSocket();

  const handleText = (e) => {
    setText(e.target.value);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImage(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if ((!text.trim() && !image) || !selectedUser?.id || isSending) return;

    try {
      setIsSending(true);
      const formData = new FormData();
      formData.append("id", selectedUser.id);
      formData.append("text", text.trim());
      if (image) {
        formData.append("image", image);
      }

      const res = await api.post("/api/messages", formData, {
        params: {
          isGroup: isGroupSelected,
        },
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data?.message) {
        setMessages((prev) =>
          prev.some((msg) => msg.id === res.data?.message.id)
            ? prev
            : [...prev, res.data?.message],
        );
      }

      setText("");
      clearImage();
    } catch (error) {
      console.log(
        "Full error response:",
        error.response?.data || error.message,
      );
    } finally {
      setIsSending(false);
    }
  };

  const isDisabled = !isJoined && isGroupSelected;

  return (
    <section className="message-footer flex-column">
      {preview && (
        <div className="image-preview-bar">
          <img src={preview} alt="Preview" />
          <button type="button" onClick={clearImage} aria-label="Remove image">
            &times;
          </button>
        </div>
      )}

      <form onSubmit={handleSendMessage} className="d-flex gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          disabled={isDisabled}
          onChange={handleFileChange}
        />

        <button
          type="button"
          className="btn-attach"
          disabled={isDisabled}
          aria-label="Attach image"
          onClick={() => fileInputRef.current?.click()}
        >
          <i className="fa-regular fa-image"></i>
        </button>

        <input
          disabled={isDisabled}
          type="text"
          className="form-control shadow-none border-secondary-subtle rounded-pill px-3"
          placeholder="Type a message..."
          value={text}
          onChange={handleText}
        />

        <button
          type="submit"
          disabled={isDisabled || isSending || (!text.trim() && !image)}
          className="btn btn-primary rounded-circle shadow-none d-flex align-items-center justify-content-center"
        >
          <i className="fa-regular fa-paper-plane"></i>
        </button>
      </form>
    </section>
  );
}

export default MessageFooter;
