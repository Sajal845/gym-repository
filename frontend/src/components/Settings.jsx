import React, { useState } from "react";
import { FaSave } from "react-icons/fa";
import axios from "axios";

function Settings({ gymName, setGymName, adminName, setAdminName, adminRole, setAdminRole, adminAvatar, setAdminAvatar }) {
  const [localGymName, setLocalGymName] = useState(gymName);
  const [currency, setCurrency] = useState("INR");
  const [defaultFee, setDefaultFee] = useState("1500");
  const [taxRate, setTaxRate] = useState("18");

  const [localAdminName, setLocalAdminName] = useState(adminName);
  const [localAdminRole, setLocalAdminRole] = useState(adminRole);
  const [localAdminAvatar, setLocalAdminAvatar] = useState(adminAvatar);
  const [password, setPassword] = useState("••••••••");
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(false); // will set loading inside async process
    
    try {
      setLoading(true);
      // 1. Update general gym name
      setGymName(localGymName);
      
      // 2. Call backend profile update API
      const res = await axios.put("/api/auth/update", {
        username: localAdminName,
        role: localAdminRole,
        avatar: localAdminAvatar,
        password: password
      });

      const { user, token: newToken } = res.data;

      // Update parent states
      setAdminName(user.username);
      setAdminRole(user.role);
      setAdminAvatar(user.avatar);

      // Update axios header and token storage
      axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
      if (localStorage.getItem("token")) {
        localStorage.setItem("token", newToken);
      } else {
        sessionStorage.setItem("token", newToken);
      }

      // Reset password field to bullets placeholder
      setPassword("••••••••");
      alert("Gym brand name and administrator profile updated successfully in database!");
    } catch (error) {
      console.error("Error saving settings:", error);
      alert(error.response?.data?.error || "Failed to update profile settings.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-layout-form">
      <h3 className="card-title-text" style={{ marginBottom: "20px" }}>General Gym Settings</h3>
      
      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        
        <div className="form-group-container">
          <label className="form-label-tag">Gym Brand Name</label>
          <input
            type="text"
            className="form-input-text"
            value={localGymName}
            onChange={(e) => setLocalGymName(e.target.value)}
            required
            autoComplete="off"
          />
        </div>

        <div className="form-group-container">
          <label className="form-label-tag">Base Currency</label>
          <select 
            className="form-select-dropdown"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            <option value="INR">INR (₹) - Indian Rupee</option>
            <option value="USD">USD ($) - US Dollar</option>
            <option value="EUR">EUR (€) - Euro</option>
            <option value="GBP">GBP (£) - British Pound</option>
          </select>
        </div>

        <div className="form-group-container">
          <label className="form-label-tag">Default Base Fee (Monthly)</label>
          <input
            type="number"
            className="form-input-text"
            value={defaultFee}
            onChange={(e) => setDefaultFee(e.target.value)}
            required
            autoComplete="off"
          />
        </div>

        <div className="form-group-container">
          <label className="form-label-tag">Service Tax Rate (%)</label>
          <input
            type="number"
            className="form-input-text"
            value={taxRate}
            onChange={(e) => setTaxRate(e.target.value)}
            required
            autoComplete="off"
          />
        </div>

        <div className="settings-section-divider"></div>

        <h3 className="card-title-text" style={{ marginBottom: "20px" }}>Administrator Profile Settings</h3>
        
        <div className="form-group-container">
          <label className="form-label-tag">Admin Name</label>
          <input
            type="text"
            className="form-input-text"
            value={localAdminName}
            onChange={(e) => setLocalAdminName(e.target.value)}
            required
            autoComplete="off"
          />
        </div>

        <div className="form-group-container">
          <label className="form-label-tag">Admin Role / Title</label>
          <input
            type="text"
            className="form-input-text"
            value={localAdminRole}
            onChange={(e) => setLocalAdminRole(e.target.value)}
            required
            autoComplete="off"
          />
        </div>

        <div className="form-group-container">
          <label className="form-label-tag">Admin Profile Avatar Image URL</label>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <img 
              src={localAdminAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop"} 
              alt="Avatar Preview" 
              style={{ width: "50px", height: "50px", borderRadius: "50%", objectFit: "cover", border: "2px solid var(--border-color)" }} 
            />
            <input
              type="text"
              className="form-input-text"
              value={localAdminAvatar}
              onChange={(e) => setLocalAdminAvatar(e.target.value)}
              placeholder="Enter image URL"
              autoComplete="off"
              style={{ flex: 1 }}
            />
          </div>
        </div>

        <div className="form-group-container">
          <label className="form-label-tag">Admin Access Password</label>
          <input
            type="password"
            className="form-input-text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Change admin password"
            autoComplete="new-password"
          />
        </div>

        <button type="submit" disabled={loading} className="add-member-primary-btn" style={{ marginTop: "20px", width: "100%", justifyContent: "center" }}>
          {loading ? "Saving Settings..." : <><FaSave /> Save Settings Config</>}
        </button>

      </form>
    </div>
  );
}

export default Settings;
