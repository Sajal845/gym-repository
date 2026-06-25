import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  AreaChart, Area, 
  PieChart, Pie, Cell, 
  ResponsiveContainer, 
  XAxis, YAxis, Tooltip 
} from "recharts";
import { 
  FaUsers, FaRupeeSign, 
  FaClock, FaCalendarCheck, 
  FaEllipsisV, FaArrowUp, FaArrowDown,
  FaPlus, FaUser, FaPhone, FaCalendarAlt
} from "react-icons/fa";

function Dashboard({ search, setSearch, setActivePage }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Home-screen CRUD & Modal States
  const [members, setMembers] = useState([]);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [isEditingMember, setIsEditingMember] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [memberFormData, setMemberFormData] = useState({
    name: "",
    phone: "",
    monthlyFee: "",
    plan: "1 Month",
    status: "Active",
    photo: null
  });
  const [photoPreview, setPhotoPreview] = useState("");

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentFormData, setPaymentFormData] = useState({
    memberId: "",
    amount: "",
    status: "Paid",
    paymentMethod: "Cash",
    date: new Date().toISOString().split('T')[0]
  });

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get("/api/dashboard/stats");
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching dashboard statistics:", error);
    }
  };

  const fetchMembers = async () => {
    try {
      const res = await axios.get("/api/members");
      setMembers(res.data);
    } catch (error) {
      console.error("Error fetching members:", error);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await Promise.all([fetchDashboardStats(), fetchMembers()]);
      setLoading(false);
    };
    initData();
  }, []);

  // Member Modal Openers & Actions
  const handleOpenAddMemberModal = () => {
    setIsEditingMember(false);
    setEditingMemberId(null);
    setMemberFormData({
      name: "",
      phone: "",
      monthlyFee: "",
      plan: "1 Month",
      status: "Active",
      photo: null
    });
    setPhotoPreview("");
    setMemberModalOpen(true);
  };

  const handleOpenEditMemberModal = (member) => {
    setIsEditingMember(true);
    setEditingMemberId(member._id);
    setMemberFormData({
      name: member.name,
      phone: member.phone,
      monthlyFee: member.monthlyFee,
      plan: member.plan || "1 Month",
      status: member.status || "Active",
      photo: null
    });
    setPhotoPreview(member.photo ? `/uploads/${member.photo}` : "");
    setMemberModalOpen(true);
  };

  const handleMemberFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMemberFormData({ ...memberFormData, photo: file });
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveMember = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("name", memberFormData.name);
    data.append("phone", memberFormData.phone);
    data.append("monthlyFee", memberFormData.monthlyFee);
    data.append("plan", memberFormData.plan);
    data.append("status", memberFormData.status);
    if (memberFormData.photo) {
      data.append("photo", memberFormData.photo);
    }

    try {
      if (isEditingMember) {
        await axios.put(`/api/members/${editingMemberId}`, data);
      } else {
        await axios.post("/api/members", data);
      }
      setMemberModalOpen(false);
      await Promise.all([fetchDashboardStats(), fetchMembers()]);
    } catch (error) {
      console.error("Error saving member from dashboard:", error);
      alert(error.response?.data?.error || "Failed to save member.");
    }
  };

  const handleDeleteMember = async (id) => {
    if (window.confirm("Are you sure you want to delete this member?")) {
      try {
        await axios.delete(`/api/members/${id}`);
        await Promise.all([fetchDashboardStats(), fetchMembers()]);
      } catch (error) {
        console.error("Error deleting member from dashboard:", error);
      }
    }
  };

  // Payment Modal Openers & Actions
  const handleOpenRecordPaymentModal = () => {
    setPaymentFormData({
      memberId: members.length > 0 ? members[0]._id : "",
      amount: members.length > 0 ? members[0].monthlyFee : "",
      status: "Paid",
      paymentMethod: "Cash",
      date: new Date().toISOString().split('T')[0]
    });
    setPaymentModalOpen(true);
  };

  const handleOpenQuickPayModal = (member) => {
    setPaymentFormData({
      memberId: member._id,
      amount: member.monthlyFee,
      status: "Paid",
      paymentMethod: "Cash",
      date: new Date().toISOString().split('T')[0]
    });
    setPaymentModalOpen(true);
  };

  const handlePaymentMemberChange = (e) => {
    const selectedId = e.target.value;
    const selectedMember = members.find(m => m._id === selectedId);
    setPaymentFormData({
      ...paymentFormData,
      memberId: selectedId,
      amount: selectedMember ? selectedMember.monthlyFee : ""
    });
  };

  const handleSavePayment = async (e) => {
    e.preventDefault();
    if (!paymentFormData.memberId || !paymentFormData.amount) {
      alert("Please select a member and enter an amount");
      return;
    }
    
    try {
      await axios.post("/api/payments", paymentFormData);
      setPaymentModalOpen(false);
      await Promise.all([fetchDashboardStats(), fetchMembers()]);
    } catch (error) {
      console.error("Error saving payment from dashboard:", error);
    }
  };

  const handleTogglePaymentStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "Paid" ? "Pending" : "Paid";
    try {
      await axios.put(`/api/payments/${id}`, { status: newStatus });
      await fetchDashboardStats();
    } catch (error) {
      console.error("Error updating payment status on dashboard:", error);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
        <h3>Loading Dashboard...</h3>
      </div>
    );
  }

  const dashboardStats = stats || {
    totalMembers: 0,
    activeMembers: 0,
    totalRevenue: 0,
    pendingFeesCount: 0,
    attendance: { percentage: 0, present: 0, absent: 0, total: 0 },
    recentMembers: [],
    recentPayments: [],
    revenueOverview: []
  };

  // KPI Mini Sparkline Data
  const memberSparkData = [
    { value: Math.max(0, dashboardStats.totalMembers - 3) }, 
    { value: Math.max(0, dashboardStats.totalMembers - 2) }, 
    { value: Math.max(0, dashboardStats.totalMembers - 1) }, 
    { value: dashboardStats.totalMembers }
  ];

  const revenueSparkData = [
    { value: Math.max(0, dashboardStats.totalRevenue - 5000) }, 
    { value: Math.max(0, dashboardStats.totalRevenue - 2000) }, 
    { value: dashboardStats.totalRevenue }
  ];

  const pendingSparkData = [
    { value: Math.max(0, dashboardStats.pendingFeesCount + 1) }, 
    { value: Math.max(0, dashboardStats.pendingFeesCount) }
  ];

  const attendanceSparkData = [
    { value: 75 }, 
    { value: dashboardStats.attendance.percentage }
  ];

  const donutData = [
    { name: "Present", value: dashboardStats.attendance.present, color: "#10b981" },
    { name: "Absent", value: dashboardStats.attendance.absent, color: "#ef4444" }
  ];

  const filteredRecentMembers = (dashboardStats.recentMembers || []).filter(member => {
    const q = (search || "").toLowerCase();
    return (
      (member.name && member.name.toLowerCase().includes(q)) ||
      (member.gymId && member.gymId.toLowerCase().includes(q)) ||
      (member.phone && member.phone.includes(q))
    );
  });

  const filteredRecentPayments = (dashboardStats.recentPayments || []).filter(payment => {
    const q = (search || "").toLowerCase();
    return (
      (payment.memberName && payment.memberName.toLowerCase().includes(q)) ||
      (payment.paymentMethod && payment.paymentMethod.toLowerCase().includes(q)) ||
      (payment.status && payment.status.toLowerCase().includes(q)) ||
      (payment.amount && String(payment.amount).includes(q))
    );
  });

  return (
    <div>
      {/* Quick Actions Panel */}
      <div className="dashboard-section-card" style={{ marginBottom: "24px" }}>
        <h4 className="card-title-text" style={{ marginBottom: "16px", fontSize: "14px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Quick Management Panel</h4>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          <button className="add-member-primary-btn" onClick={handleOpenAddMemberModal}>
            <FaPlus /> Quick Add Member
          </button>
          <button className="add-member-primary-btn" onClick={handleOpenRecordPaymentModal} style={{ backgroundColor: "#10b981", boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)" }}>
            <FaRupeeSign /> Quick Record Payment
          </button>
          <button className="add-member-primary-btn" onClick={() => setActivePage("attendance")} style={{ backgroundColor: "#3b82f6", boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)" }}>
            <FaCalendarCheck /> Mark Today's Attendance
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="dashboard-kpi-grid">
        <div className="kpi-card-box" onClick={() => { if (setSearch) setSearch(""); setActivePage("members"); }} style={{ cursor: "pointer" }} title="Go to Members">
          <div className="kpi-left-section">
            <div className="kpi-icon-container" style={{ backgroundColor: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}>
              <FaUsers />
            </div>
            <span className="kpi-label-text">Total Members</span>
            <h3 className="kpi-value-text">{dashboardStats.totalMembers}</h3>
            <span className="kpi-trend-wrapper up">
              <FaArrowUp style={{ fontSize: "10px" }} /> Active: {dashboardStats.activeMembers}
            </span>
          </div>
          <div className="kpi-sparkline-panel">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={memberSparkData}>
                <defs>
                  <linearGradient id="purpleGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#purpleGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="kpi-card-box" onClick={() => { if (setSearch) setSearch(""); setActivePage("payments"); }} style={{ cursor: "pointer" }} title="Go to Payments">
          <div className="kpi-left-section">
            <div className="kpi-icon-container" style={{ backgroundColor: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}>
              <FaRupeeSign />
            </div>
            <span className="kpi-label-text">Revenue</span>
            <h3 className="kpi-value-text">₹{dashboardStats.totalRevenue.toLocaleString()}</h3>
            <span className="kpi-trend-wrapper up">
              <FaArrowUp style={{ fontSize: "10px" }} /> All time logs
            </span>
          </div>
          <div className="kpi-sparkline-panel">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSparkData}>
                <defs>
                  <linearGradient id="greenGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#greenGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="kpi-card-box" onClick={() => { if (setSearch) setSearch("Inactive"); setActivePage("members"); }} style={{ cursor: "pointer" }} title="Go to Inactive Members">
          <div className="kpi-left-section">
            <div className="kpi-icon-container" style={{ backgroundColor: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}>
              <FaClock />
            </div>
            <span className="kpi-label-text">Pending / Inactive</span>
            <h3 className="kpi-value-text">{dashboardStats.pendingFeesCount}</h3>
            <span className="kpi-trend-wrapper down">
              Requires renewal
            </span>
          </div>
          <div className="kpi-sparkline-panel">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={pendingSparkData}>
                <defs>
                  <linearGradient id="orangeGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#orangeGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="kpi-card-box" onClick={() => { if (setSearch) setSearch(""); setActivePage("attendance"); }} style={{ cursor: "pointer" }} title="Go to Attendance">
          <div className="kpi-left-section">
            <div className="kpi-icon-container" style={{ backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}>
              <FaCalendarCheck />
            </div>
            <span className="kpi-label-text">Attendance</span>
            <h3 className="kpi-value-text">{dashboardStats.attendance.percentage}%</h3>
            <span className="kpi-trend-wrapper up">
              Present: {dashboardStats.attendance.present}
            </span>
          </div>
          <div className="kpi-sparkline-panel">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceSparkData}>
                <defs>
                  <linearGradient id="blueGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#blueGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Middle Row: Recent Members & Revenue Overview */}
      <div className="dashboard-sections-grid">
        {/* Recent Members */}
        <div className="dashboard-section-card">
          <div className="card-header-actions-row">
            <h3 className="card-title-text">Recent Members</h3>
            <button className="card-view-all-purple-btn" onClick={() => setActivePage("members")}>View All</button>
          </div>
          <div className="table-responsive-wrapper">
            <table className="data-table-element">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th style={{ textAlign: "center" }}>Quick Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecentMembers.length > 0 ? (
                  filteredRecentMembers.map((member) => (
                    <tr key={member._id}>
                      <td>
                        <div className="table-member-profile-cell">
                          {member.photo ? (
                            <img src={`/uploads/${member.photo}`} className="table-member-avatar-img" alt={member.name} />
                          ) : (
                            <div className="table-member-avatar-fallback">{member.name.charAt(0)}</div>
                          )}
                          <div>
                            <div className="member-name-label">{member.name}</div>
                            <div className="member-gym-id-sub">{member.gymId}</div>
                          </div>
                        </div>
                      </td>
                      <td>{member.phone}</td>
                      <td>₹{member.monthlyFee}</td>
                      <td>
                        <span className={`status-badge-chip ${member.status.toLowerCase()}`}>
                          {member.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                          <button 
                            className="member-card-edit-btn" 
                            style={{ padding: "4px 8px", fontSize: "12px", width: "auto" }} 
                            onClick={() => handleOpenEditMemberModal(member)}
                          >
                            Edit
                          </button>
                          <button 
                            className="add-member-primary-btn" 
                            style={{ padding: "4px 8px", fontSize: "12px", width: "auto", backgroundColor: "#10b981", boxShadow: "none" }}
                            onClick={() => handleOpenQuickPayModal(member)}
                          >
                            Pay
                          </button>
                          <button 
                            className="member-card-delete-btn" 
                            style={{ padding: "4px 8px", fontSize: "12px" }}
                            onClick={() => handleDeleteMember(member._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", color: "var(--text-muted)" }}>No matching members found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Revenue Overview */}
        <div className="dashboard-section-card">
          <div className="card-header-actions-row">
            <h3 className="card-title-text">Revenue Overview</h3>
          </div>
          <div style={{ width: "100%", height: 220 }}>
            {dashboardStats.revenueOverview && dashboardStats.revenueOverview.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboardStats.revenueOverview} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.6}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                  <Tooltip formatter={(val) => [`₹${val}`, "Revenue"]} contentStyle={{ backgroundColor: "var(--bg-secondary)", borderColor: "var(--border-color)", borderRadius: 8, color: "var(--text-main)" }} />
                  <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#revenueGlow)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", color: "var(--text-muted)" }}>No revenue statistics logged.</div>
            )}
          </div>
          <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Total Revenue</span>
              <h4 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-main)", marginTop: 4 }}>₹{dashboardStats.totalRevenue.toLocaleString()}</h4>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Attendance Today & Recent Payments */}
      <div className="dashboard-sections-grid">
        {/* Attendance Today Donut Chart */}
        <div className="dashboard-section-card">
          <div className="card-header-actions-row">
            <h3 className="card-title-text">Attendance Today</h3>
            <button className="card-view-all-purple-btn" onClick={() => setActivePage("attendance")}>View All</button>
          </div>
          <div className="circular-donut-container">
            <div className="donut-chart-wrapper">
              <PieChart width={160} height={160}>
                <Pie
                  data={donutData}
                  cx={75}
                  cy={75}
                  innerRadius={60}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
              <div className="donut-center-percentage-text">
                {dashboardStats.attendance.percentage}%
              </div>
            </div>
            <ul className="donut-legend-list">
              <li className="donut-legend-item">
                <span className="legend-dot-indicator" style={{ backgroundColor: "#10b981" }}></span>
                <span>Present: <strong>{dashboardStats.attendance.present}</strong></span>
              </li>
              <li className="donut-legend-item">
                <span className="legend-dot-indicator" style={{ backgroundColor: "#ef4444" }}></span>
                <span>Absent: <strong>{dashboardStats.attendance.absent}</strong></span>
              </li>
              <li className="donut-legend-item">
                <span className="legend-dot-indicator" style={{ backgroundColor: "#64748b" }}></span>
                <span>Total: <strong>{dashboardStats.attendance.total}</strong></span>
              </li>
            </ul>
          </div>
        </div>

        {/* Recent Payments */}
        <div className="dashboard-section-card">
          <div className="card-header-actions-row">
            <h3 className="card-title-text">Recent Payments</h3>
            <button className="card-view-all-purple-btn" onClick={() => setActivePage("payments")}>View All</button>
          </div>
          <div className="table-responsive-wrapper">
            <table className="data-table-element">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Method</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecentPayments.length > 0 ? (
                  filteredRecentPayments.map((payment) => (
                    <tr key={payment._id}>
                      <td><strong className="member-name-label">{payment.memberName}</strong></td>
                      <td>₹{payment.amount}</td>
                      <td>{new Date(payment.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                      <td>
                        <button
                          onClick={() => handleTogglePaymentStatus(payment._id, payment.status)}
                          className={`status-badge-chip ${payment.status.toLowerCase()}`}
                          style={{ border: "none", cursor: "pointer" }}
                          title="Click to toggle payment status"
                        >
                          {payment.status}
                        </button>
                      </td>
                      <td>{payment.paymentMethod}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", color: "var(--text-muted)" }}>No matching payments found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Shared Modals for Dashboard Management */}
      
      {/* 1. Quick Add / Edit Member Modal */}
      {memberModalOpen && (
        <div className="modal-overlay-bg" style={{ zIndex: 101 }}>
          <div className="modal-content-card">
            <div className="modal-header-row">
              <h3 className="modal-title-text">{isEditingMember ? "Edit Member" : "Add New Member"}</h3>
              <button className="modal-close-icon-btn" onClick={() => setMemberModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSaveMember}>
              <div className="modal-form-body">
                <div className="form-group-container">
                  <label className="form-label-tag">Full Name *</label>
                  <input
                    type="text"
                    required
                    autoComplete="off"
                    className="form-input-text"
                    placeholder="Enter full name"
                    value={memberFormData.name}
                    onChange={(e) => setMemberFormData({ ...memberFormData, name: e.target.value })}
                  />
                </div>

                <div className="form-group-container">
                  <label className="form-label-tag">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    autoComplete="off"
                    className="form-input-text"
                    placeholder="Enter phone number"
                    value={memberFormData.phone}
                    onChange={(e) => setMemberFormData({ ...memberFormData, phone: e.target.value })}
                  />
                </div>

                <div className="form-group-container">
                  <label className="form-label-tag">Monthly Fee (₹) *</label>
                  <input
                    type="number"
                    required
                    autoComplete="off"
                    className="form-input-text"
                    placeholder="Enter monthly fee amount"
                    value={memberFormData.monthlyFee}
                    onChange={(e) => setMemberFormData({ ...memberFormData, monthlyFee: e.target.value })}
                  />
                </div>

                <div className="form-group-container">
                  <label className="form-label-tag">Membership Plan</label>
                  <select
                    className="form-select-dropdown"
                    value={memberFormData.plan}
                    onChange={(e) => setMemberFormData({ ...memberFormData, plan: e.target.value })}
                  >
                    <option value="1 Month">1 Month</option>
                    <option value="3 Months">3 Months</option>
                    <option value="6 Months">6 Months</option>
                    <option value="1 Year">1 Year</option>
                  </select>
                </div>

                <div className="form-group-container">
                  <label className="form-label-tag">Status</label>
                  <select
                    className="form-select-dropdown"
                    value={memberFormData.status}
                    onChange={(e) => setMemberFormData({ ...memberFormData, status: e.target.value })}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="form-group-container">
                  <label className="form-label-tag">Profile Photo</label>
                  <div className="form-image-upload-wrapper">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Preview" className="form-image-preview-thumbnail" />
                    ) : (
                      <div className="form-image-preview-thumbnail" style={{ display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "var(--bg-primary)" }}>
                        <FaUser style={{ margin: "auto", color: "var(--text-muted)" }} />
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleMemberFileChange}
                      style={{ fontSize: "13px" }}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer-actions">
                <button type="button" className="btn-secondary-cancel" onClick={() => setMemberModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary-submit">
                  {isEditingMember ? "Save Changes" : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Quick Record Payment Modal */}
      {paymentModalOpen && (
        <div className="modal-overlay-bg" style={{ zIndex: 101 }}>
          <div className="modal-content-card">
            <div className="modal-header-row">
              <h3 className="modal-title-text">Record Gym Payment</h3>
              <button className="modal-close-icon-btn" onClick={() => setPaymentModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSavePayment}>
              <div className="modal-form-body">
                <div className="form-group-container">
                  <label className="form-label-tag">Select Member *</label>
                  <select
                    className="form-select-dropdown"
                    value={paymentFormData.memberId}
                    onChange={handlePaymentMemberChange}
                    required
                  >
                    <option value="">-- Choose Member --</option>
                    {members.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name} ({m.gymId})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group-container">
                  <label className="form-label-tag">Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    autoComplete="off"
                    className="form-input-text"
                    placeholder="Enter payment amount"
                    value={paymentFormData.amount}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, amount: e.target.value })}
                  />
                </div>

                <div className="form-group-container">
                  <label className="form-label-tag">Payment Method</label>
                  <select
                    className="form-select-dropdown"
                    value={paymentFormData.paymentMethod}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, paymentMethod: e.target.value })}
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI (GPay/PhonePe/Paytm)</option>
                    <option value="Card">Credit/Debit Card</option>
                  </select>
                </div>

                <div className="form-group-container">
                  <label className="form-label-tag">Payment Status</label>
                  <select
                    className="form-select-dropdown"
                    value={paymentFormData.status}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, status: e.target.value })}
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>

                <div className="form-group-container">
                  <label className="form-label-tag">Payment Date</label>
                  <input
                    type="date"
                    required
                    className="form-input-text"
                    value={paymentFormData.date}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, date: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer-actions">
                <button type="button" className="btn-secondary-cancel" onClick={() => setPaymentModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary-submit">
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
