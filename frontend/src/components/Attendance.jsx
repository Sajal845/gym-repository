import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaSave, FaCheck, FaTimes } from "react-icons/fa";

function Attendance({ search }) {
  const [members, setMembers] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  // Map of memberId -> status ("Present" / "Absent")
  const [attendanceRecords, setAttendanceRecords] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch all members
      const membersRes = await axios.get("/api/members");
      const activeMembers = membersRes.data.filter(m => m.status === "Active");
      setMembers(activeMembers);

      // 2. Fetch attendance logs for selected date
      const attendanceRes = await axios.get(`/api/attendance?date=${attendanceDate}`);
      
      // Initialize map
      const recordsMap = {};
      
      // Default all active members to "Present"
      activeMembers.forEach(m => {
        recordsMap[m._id] = "Present";
      });

      // Override with recorded attendance if exists
      attendanceRes.data.forEach(log => {
        recordsMap[log.memberId] = log.status;
      });

      setAttendanceRecords(recordsMap);
    } catch (error) {
      console.error("Error fetching attendance data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [attendanceDate]);

  const handleToggleStatus = (memberId) => {
    const currentStatus = attendanceRecords[memberId];
    const newStatus = currentStatus === "Present" ? "Absent" : "Present";
    setAttendanceRecords(prev => ({
      ...prev,
      [memberId]: newStatus
    }));
  };

  const handleSaveAttendance = async () => {
    try {
      const recordsList = Object.keys(attendanceRecords).map(id => ({
        memberId: id,
        status: attendanceRecords[id]
      }));

      await axios.post("/api/attendance/bulk", {
        records: recordsList,
        date: attendanceDate
      });

      alert("Attendance saved successfully!");
      fetchData();
    } catch (error) {
      console.error("Error saving attendance:", error);
      alert("Failed to save attendance");
    }
  };

  const presentCount = members.filter(m => attendanceRecords[m._id] === "Present").length;
  const absentCount = members.filter(m => attendanceRecords[m._id] === "Absent").length;
  const totalCount = members.length;
  const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  const filteredMembers = members.filter((m) => {
    const q = (search || "").toLowerCase();
    return (
      (m.name && m.name.toLowerCase().includes(q)) ||
      (m.gymId && m.gymId.toLowerCase().includes(q)) ||
      (m.phone && m.phone.includes(q))
    );
  });

  return (
    <div className="attendance-layout-vertical">
      {/* Attendance Header Controls */}
      <div className="attendance-filters-row">
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span className="form-label-tag" style={{ margin: 0 }}>Select Date:</span>
          <input
            type="date"
            className="date-picker-input-field"
            value={attendanceDate}
            onChange={(e) => setAttendanceDate(e.target.value)}
          />
        </div>

        <div className="attendance-aggregate-stats-list">
          <span className="attendance-stat-badge">Total Active: <strong>{totalCount}</strong></span>
          <span className="attendance-stat-badge" style={{ color: "var(--success)" }}>Present: <strong>{presentCount}</strong></span>
          <span className="attendance-stat-badge" style={{ color: "var(--danger)" }}>Absent: <strong>{absentCount}</strong></span>
          <span className="attendance-stat-badge" style={{ color: "var(--primary)" }}>Rate: <strong>{percentage}%</strong></span>
        </div>
      </div>

      {/* Attendance Checklist */}
      <div className="dashboard-section-card">
        <div className="card-header-actions-row">
          <h3 className="card-title-text">Attendance Checklist</h3>
          <button className="save-attendance-floating-btn" onClick={handleSaveAttendance} style={{ margin: 0 }}>
            <FaSave /> Save Attendance
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "20px" }}>Loading Checklist...</div>
        ) : (
          <div className="table-responsive-wrapper">
            <table className="data-table-element">
              <thead>
                <tr>
                  <th>Gym ID</th>
                  <th>Member Name</th>
                  <th>Phone Number</th>
                  <th style={{ textAlign: "center" }}>Status Toggle</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.length > 0 ? (
                  filteredMembers.map((m) => (
                    <tr key={m._id}>
                      <td><strong className="member-gym-id-badge" style={{ margin: 0 }}>{m.gymId}</strong></td>
                      <td>
                        <div className="table-member-profile-cell">
                          {m.photo ? (
                            <img src={`/uploads/${m.photo}`} className="table-member-avatar-img" alt={m.name} />
                          ) : (
                            <div className="table-member-avatar-fallback">{m.name.charAt(0)}</div>
                          )}
                          <span className="member-name-label">{m.name}</span>
                        </div>
                      </td>
                      <td>{m.phone}</td>
                      <td style={{ textAlign: "center" }}>
                        <button
                          onClick={() => handleToggleStatus(m._id)}
                          className={`attendance-toggle-action-btn ${attendanceRecords[m._id]?.toLowerCase() || "present"}`}
                          title="Click to toggle Present/Absent"
                        >
                          {attendanceRecords[m._id] === "Present" ? (
                            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <FaCheck /> Present
                            </span>
                          ) : (
                            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <FaTimes /> Absent
                            </span>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" style={{ textAlign: "center", color: "var(--text-muted)", padding: "20px" }}>
                      No matching members found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Attendance;
