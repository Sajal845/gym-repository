import React from "react";
import { 
  FaDumbbell, 
  FaThLarge, 
  FaUsers, 
  FaCreditCard, 
  FaCalendarCheck, 
  FaChartLine, 
  FaCog 
} from "react-icons/fa";

function Sidebar({ activePage, setActivePage, gymName, isCollapsed, adminName, adminRole, adminAvatar }) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <FaThLarge className="sidebar-item-icon" /> },
    { id: "members", label: "Members", icon: <FaUsers className="sidebar-item-icon" /> },
    { id: "payments", label: "Payments", icon: <FaCreditCard className="sidebar-item-icon" /> },
    { id: "attendance", label: "Attendance", icon: <FaCalendarCheck className="sidebar-item-icon" /> },
    { id: "analytics", label: "Analytics", icon: <FaChartLine className="sidebar-item-icon" /> },
    { id: "settings", label: "Settings", icon: <FaCog className="sidebar-item-icon" /> }
  ];

  return (
    <aside className={`sidebar ${isCollapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo-container">
          <FaDumbbell />
        </div>
        <h2 className="sidebar-title">{gymName}</h2>
      </div>

      <ul className="sidebar-menu">
        {menuItems.map((item) => (
          <li
            key={item.id}
            className={`sidebar-item ${activePage === item.id ? "active" : ""}`}
            onClick={() => setActivePage(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>

      <div className="sidebar-footer" onClick={() => setActivePage("settings")} style={{ cursor: "pointer" }} title="Go to Settings">
        {adminAvatar ? (
          <img src={adminAvatar} alt="Admin Profile" style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover", border: "2px solid var(--border-light)" }} />
        ) : (
          <div className="user-avatar-circle">
            {adminName ? adminName.charAt(0) : "A"}
          </div>
        )}
        <div className="user-info-text">
          <span className="user-name-title">{adminName}</span>
          <span className="user-role-subtitle">{adminRole}</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
