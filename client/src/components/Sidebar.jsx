import { useUtility } from "../context/UtilityContext";

function Sidebar({ onSelectGroup }) {
  const { onSetChatOpened } = useUtility();

  return (
    <aside className="sidebar-descktop">
      <div
        onClick={() => {
          onSelectGroup(false);
          onSetChatOpened?.(false);
        }}
      >
        <i className="fa-solid fa-user"></i>
        <span>Users</span>
      </div>

      <div
        onClick={() => {
          onSelectGroup(true);
          onSetChatOpened?.(false);
        }}
      >
        <i className="fa-solid fa-users"></i>
        <span>Groups</span>
      </div>
    </aside>
  );
}

export default Sidebar;
