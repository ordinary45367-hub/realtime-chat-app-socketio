import { useUtility } from "../context/UtilityContext";
import "./Style.css";
function NavigationBar({ onSelectGroup, isGroupSelected }) {
  const { isChatOpend } = useUtility();

  return (
    <nav className={`mobile-bottom-nav ${isChatOpend && "hide"}`}>
      <div
        className={
          !isGroupSelected ? "mobile-nav-item active" : "mobile-nav-item"
        }
        onClick={() => onSelectGroup(false)}
      >
        <i className="fa-solid fa-user"></i>
        <span>Users</span>
      </div>

      <div
        className={
          isGroupSelected ? "mobile-nav-item active" : "mobile-nav-item"
        }
        onClick={() => onSelectGroup(true)}
      >
        <i className="fa-solid fa-users"></i>
        <span>Groups</span>
      </div>
    </nav>
  );
}

export default NavigationBar;
