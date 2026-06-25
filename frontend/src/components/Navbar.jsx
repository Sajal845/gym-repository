import React, { useState, useEffect, useRef } from "react";
import { FaBars, FaSearch, FaSun, FaMoon, FaRegBell, FaUser, FaCog, FaSignOutAlt } from "react-icons/fa";

function Navbar({ search, setSearch, theme, toggleTheme, toggleSidebar, setActivePage, adminAvatar, onLogout }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  
  const [notifications, setNotifications] = useState([
    { id: 1, text: "New member John Doe joined.", time: "10 mins ago", read: false },
    { id: 2, text: "Vikas Singh logged a payment of ₹4800.", time: "1 hour ago", read: false },
    { id: 3, text: "Attendance summary logged for today.", time: "2 hours ago", read: false }
  ]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close dropdowns if clicked outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const handleNotificationClick = (n) => {
    setNotifications(notifications.map(item => item.id === n.id ? { ...item, read: true } : item));
    if (!n.read) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
    if (n.text.includes("John Doe")) {
      setSearch("John Doe");
      setActivePage("members");
    } else if (n.text.includes("Vikas Singh")) {
      setSearch("Vikas Singh");
      setActivePage("payments");
    } else if (n.text.includes("Attendance summary")) {
      setActivePage("attendance");
    }
    setNotificationsOpen(false);
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      onLogout();
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button className="hamburger-menu-btn" onClick={toggleSidebar} title="Toggle Sidebar">
          <FaBars />
        </button>
        <div className="navbar-search-container">
          <FaSearch className="search-icon-symbol" />
          <input
            type="text"
            className="search-input-field"
            placeholder="Search members, plans, payments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="navbar-right">
        {/* Theme Toggle */}
        <button 
          className="icon-badge-btn" 
          onClick={toggleTheme} 
          title="Toggle Theme"
        >
          {theme === "dark" ? <FaSun /> : <FaMoon />}
        </button>
        
        {/* Notifications Icon & Dropdown */}
        <div style={{ position: "relative" }} ref={notifRef}>
          <button 
            className="icon-badge-btn" 
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            title="Notifications"
          >
            <FaRegBell />
            {unreadCount > 0 && <span className="notification-count-badge">{unreadCount}</span>}
          </button>

          {notificationsOpen && (
            <div className="dropdown-panel-box active" style={{ right: 0, width: "320px" }}>
              <div className="dropdown-header-row">
                <span className="dropdown-title-label">Notifications</span>
                {unreadCount > 0 && (
                  <button className="dropdown-action-btn" onClick={handleMarkAllRead}>
                    Mark all read
                  </button>
                )}
              </div>
              <ul className="dropdown-list-menu">
                {notifications.map((n) => (
                  <li 
                    key={n.id} 
                    className={`dropdown-list-item-notif ${n.read ? "read" : "unread"}`}
                    onClick={() => handleNotificationClick(n)}
                  >
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      <span className="dropdown-item-text">{n.text}</span>
                      <span className="dropdown-item-time">{n.time}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        
        {/* User Profile Avatar & Dropdown */}
        <div style={{ position: "relative" }} ref={profileRef}>
          <img
            className="navbar-profile-image"
            src={adminAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop"}
            alt="Admin Profile"
            onClick={() => setProfileOpen(!profileOpen)}
          />

          {profileOpen && (
            <div className="dropdown-panel-box active" style={{ right: 0, width: "180px" }}>
              <ul className="dropdown-list-menu">
                <li className="dropdown-list-item-link" onClick={() => { setActivePage("settings"); setProfileOpen(false); }}>
                  <FaUser className="dropdown-icon" /> <span>My Profile</span>
                </li>
                <li className="dropdown-list-item-link" onClick={() => { setActivePage("settings"); setProfileOpen(false); }}>
                  <FaCog className="dropdown-icon" /> <span>Settings</span>
                </li>
                <li className="dropdown-list-item-link logout" onClick={handleLogout}>
                  <FaSignOutAlt className="dropdown-icon" /> <span>Logout</span>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
