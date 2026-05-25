import React from "react";

function Sidebar({ setActivePage }) {
  return (
    <div className="sidebar">
      <h2>Gym Admin</h2>

      <ul>
        <li onClick={() => setActivePage("dashboard")}>
          Dashboard
        </li>

        <li onClick={() => setActivePage("members")}>
          Members
        </li>

        <li onClick={() => setActivePage("payments")}>
          Payments
        </li>

        <li onClick={() => setActivePage("attendance")}>
          Attendance
        </li>

        <li onClick={() => setActivePage("analytics")}>
          Analytics
        </li>

        <li onClick={() => setActivePage("settings")}>
          Settings
        </li>
      </ul>
    </div>
  );
}

export default Sidebar;