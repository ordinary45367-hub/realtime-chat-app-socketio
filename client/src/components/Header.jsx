import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import ProfileModal from "./ProfileModal";
import userImage from "../assets/Images/user.jpeg";
import "./Style.css";

function Header() {
  const { user } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <>
      <header>
        <div className="header-top-row">
          <h1>Chats</h1>
          <button
            type="button"
            className="header-profile-btn"
            onClick={() => setIsProfileOpen(true)}
            title="My Profile"
          >
            <img
              src={user?.thumbnail || userImage}
              alt={user?.name || "My profile"}
            />
          </button>
        </div>

        <div className="search-box">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Search..." />
        </div>
      </header>

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
    </>
  );
}

export default Header;
