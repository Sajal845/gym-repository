import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaPlus, FaUser, FaPhone, FaRupeeSign, FaCalendarAlt } from "react-icons/fa";

function Members({ search }) {
  const [members, setMembers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    monthlyFee: "",
    plan: "1 Month",
    status: "Active",
    photo: null
  });
  
  const [photoPreview, setPhotoPreview] = useState("");

  const fetchMembers = async () => {
    try {
      const res = await axios.get("/api/members");
      setMembers(res.data);
    } catch (error) {
      console.error("Error fetching members:", error);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleOpenAddModal = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      name: "",
      phone: "",
      monthlyFee: "",
      plan: "1 Month",
      status: "Active",
      photo: null
    });
    setPhotoPreview("");
    setModalOpen(true);
  };

  const handleOpenEditModal = (member) => {
    setIsEditing(true);
    setEditingId(member._id);
    setFormData({
      name: member.name,
      phone: member.phone,
      monthlyFee: member.monthlyFee,
      plan: member.plan || "1 Month",
      status: member.status || "Active",
      photo: null
    });
    setPhotoPreview(member.photo ? `/uploads/${member.photo}` : "");
    setModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, photo: file });
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const data = new FormData();
    data.append("name", formData.name);
    data.append("phone", formData.phone);
    data.append("monthlyFee", formData.monthlyFee);
    data.append("plan", formData.plan);
    data.append("status", formData.status);
    if (formData.photo) {
      data.append("photo", formData.photo);
    }

    try {
      if (isEditing) {
        await axios.put(`/api/members/${editingId}`, data);
      } else {
        await axios.post("/api/members", data);
      }
      setModalOpen(false);
      fetchMembers();
    } catch (error) {
      console.error("Error saving member:", error);
      alert(error.response?.data?.error || "An error occurred while saving the member.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this member?")) {
      try {
        await axios.delete(`/api/members/${id}`);
        fetchMembers();
      } catch (error) {
        console.error("Error deleting member:", error);
      }
    }
  };

  const filteredMembers = members.filter((member) => {
    const q = (search || "").toLowerCase();
    return (
      (member.name && member.name.toLowerCase().includes(q)) ||
      (member.gymId && member.gymId.toLowerCase().includes(q)) ||
      (member.phone && member.phone.includes(q)) ||
      (member.status && member.status.toLowerCase().includes(q))
    );
  });

  return (
    <div>
      {/* Top Actions Row */}
      <div className="members-top-search-row">
        <div style={{ flex: 1 }}></div>
        <button className="add-member-primary-btn" onClick={handleOpenAddModal}>
          <FaPlus /> Add Member
        </button>
      </div>

      {/* Members Cards Grid */}
      <div className="members-cards-container-grid">
        {filteredMembers.length > 0 ? (
          filteredMembers.map((member) => (
            <div className="member-detail-profile-card" key={member._id}>
              {member.photo ? (
                <img
                  src={`/uploads/${member.photo}`}
                  alt={member.name}
                  className="member-card-photo-img"
                />
              ) : (
                <div className="member-card-avatar-placeholder">
                  {member.name.charAt(0)}
                </div>
              )}
              
              <h3 className="member-card-name-title">{member.name}</h3>
              <span className="member-card-gym-id-badge">{member.gymId}</span>
              
              <div className="member-card-details-list">
                <span>
                  <FaPhone style={{ fontSize: "12px" }} /> {member.phone}
                </span>
                <span>
                  <FaRupeeSign style={{ fontSize: "12px" }} /> {member.monthlyFee} / Month
                </span>
                <span>
                  Plan: <strong>{member.plan}</strong>
                </span>
                <span>
                  <FaCalendarAlt style={{ fontSize: "12px" }} /> Joined: {new Date(member.admissionDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
              
              <span className={`status-badge-chip ${member.status.toLowerCase()}`} style={{ marginBottom: "20px" }}>
                {member.status}
              </span>

              <div className="member-card-actions-wrapper">
                <button className="member-card-edit-btn" onClick={() => handleOpenEditModal(member)}>
                  Edit
                </button>
                <button className="member-card-delete-btn" onClick={() => handleDelete(member._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
            <h3>No members found</h3>
            <p>Click "Add Member" to create a new gym member record.</p>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay-bg">
          <div className="modal-content-card">
            <div className="modal-header-row">
              <h3 className="modal-title-text">{isEditing ? "Edit Member" : "Add New Member"}</h3>
              <button className="modal-close-icon-btn" onClick={() => setModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="modal-form-body">
                <div className="form-group-container">
                  <label className="form-label-tag">Full Name *</label>
                  <input
                    type="text"
                    required
                    autoComplete="off"
                    className="form-input-text"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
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
                    value={formData.monthlyFee}
                    onChange={(e) => setFormData({ ...formData, monthlyFee: e.target.value })}
                  />
                </div>

                <div className="form-group-container">
                  <label className="form-label-tag">Membership Plan</label>
                  <select
                    className="form-select-dropdown"
                    value={formData.plan}
                    onChange={(e) => setFormData({ ...formData, plan: e.target.value })}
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
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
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
                      onChange={handleFileChange}
                      style={{ fontSize: "13px" }}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer-actions">
                <button type="button" className="btn-secondary-cancel" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary-submit">
                  {isEditing ? "Save Changes" : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Members;
