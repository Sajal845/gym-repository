import React, { useState } from "react";
import axios from "axios";
import { FaUser, FaEnvelope, FaLock, FaCheckCircle, FaUserPlus, FaSignInAlt } from "react-icons/fa";

// Selection of premium avatar options for registration
const AVATAR_OPTIONS = [
  { url: "https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=150&auto=format&fit=crop", label: "Trainer Female" },
  { url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop", label: "Trainer Male" },
  { url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop", label: "Athletic Female" },
  { url: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=150&auto=format&fit=crop", label: "Athletic Male" },
  { url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=150&auto=format&fit=crop", label: "Coach Female" },
  { url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=150&auto=format&fit=crop", label: "Coach Male" }
];

function Auth({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "Administrator",
    avatar: AVATAR_OPTIONS[0].url
  });
  const [stayLoggedIn, setStayLoggedIn] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSelectAvatar = (url) => {
    setFormData({
      ...formData,
      avatar: url
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    
    // Validations
    if (!isLogin && formData.password !== formData.confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        // Login API Call
        const res = await axios.post("/api/auth/login", {
          usernameOrEmail: formData.username,
          password: formData.password
        });
        
        const { user, token } = res.data;
        
        // Save token to localStorage or sessionStorage based on Stay Logged In
        if (stayLoggedIn) {
          localStorage.setItem("token", token);
          sessionStorage.removeItem("token"); // Clean up other storage just in case
        } else {
          sessionStorage.setItem("token", token);
          localStorage.removeItem("token");
        }
        
        setSuccessMsg("Logged in successfully!");
        setTimeout(() => {
          onLoginSuccess(user, token);
        }, 800);
      } else {
        // Registration API Call
        const res = await axios.post("/api/auth/register", {
          username: formData.username,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          avatar: formData.avatar
        });

        const { user, token } = res.data;

        // Save token
        if (stayLoggedIn) {
          localStorage.setItem("token", token);
          sessionStorage.removeItem("token");
        } else {
          sessionStorage.setItem("token", token);
          localStorage.removeItem("token");
        }

        setSuccessMsg("Account registered successfully!");
        setTimeout(() => {
          onLoginSuccess(user, token);
        }, 800);
      }
    } catch (err) {
      console.error("Auth error:", err);
      setErrorMsg(err.response?.data?.error || "Authentication failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-fullscreen-container">
      {/* Background visual shapes */}
      <div className="auth-bg-blob blob-1"></div>
      <div className="auth-bg-blob blob-2"></div>
      
      <div className="auth-glass-panel">
        <div className="auth-header-brand">
          <div className="auth-logo-symbol">🏋️</div>
          <h2>IRON FORGE GYM</h2>
          <p className="auth-subtitle">Administration Portal</p>
        </div>

        {errorMsg && (
          <div className="auth-alert-message danger">
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="auth-alert-message success">
            <FaCheckCircle /> <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off">
          {/* USERNAME or EMAIL input */}
          <div className="auth-input-group">
            <label className="auth-input-label">{isLogin ? "Username or Email" : "Username"}</label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon"><FaUser /></span>
              <input
                type="text"
                name="username"
                required
                className="auth-form-field"
                placeholder={isLogin ? "Enter username or email" : "Choose username"}
                value={formData.username}
                onChange={handleChange}
                autoComplete="chrome-off"
              />
            </div>
          </div>

          {/* EMAIL input for register */}
          {!isLogin && (
            <div className="auth-input-group">
              <label className="auth-input-label">Email Address</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><FaEnvelope /></span>
                <input
                  type="email"
                  name="email"
                  required
                  className="auth-form-field"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="chrome-off"
                />
              </div>
            </div>
          )}

          {/* PASSWORD input */}
          <div className="auth-input-group">
            <label className="auth-input-label">Password</label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon"><FaLock /></span>
              <input
                type="password"
                name="password"
                required
                className="auth-form-field"
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
              />
            </div>
          </div>

          {/* CONFIRM PASSWORD input for register */}
          {!isLogin && (
            <div className="auth-input-group">
              <label className="auth-input-label">Confirm Password</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><FaLock /></span>
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  className="auth-form-field"
                  placeholder="Repeat password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
              </div>
            </div>
          )}

          {/* AVATAR SELECTION for register */}
          {!isLogin && (
            <div className="auth-avatar-selection-group">
              <label className="auth-input-label">Choose Avatar Profile</label>
              <div className="auth-avatars-grid">
                {AVATAR_OPTIONS.map((av) => (
                  <div
                    key={av.url}
                    className={`auth-avatar-option-card ${formData.avatar === av.url ? "selected" : ""}`}
                    onClick={() => handleSelectAvatar(av.url)}
                  >
                    <img src={av.url} alt={av.label} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STAY LOGGED IN checkbox */}
          <div className="auth-remember-me-row">
            <label className="auth-checkbox-container">
              <input
                type="checkbox"
                checked={stayLoggedIn}
                onChange={(e) => setStayLoggedIn(e.target.checked)}
              />
              <span className="checkmark"></span>
              Keep me logged in
            </label>
          </div>

          {/* SUBMIT BUTTON */}
          <button type="submit" disabled={loading} className="auth-submit-btn">
            {loading ? (
              <span className="auth-loading-spinner"></span>
            ) : isLogin ? (
              <>
                <FaSignInAlt /> Log In
              </>
            ) : (
              <>
                <FaUserPlus /> Create Admin Account
              </>
            )}
          </button>
        </form>

        <div className="auth-toggle-helper">
          {isLogin ? (
            <span>
              Don't have an administrator account?{" "}
              <button type="button" onClick={() => { setIsLogin(false); setErrorMsg(""); }}>
                Register here
              </button>
            </span>
          ) : (
            <span>
              Already have an account?{" "}
              <button type="button" onClick={() => { setIsLogin(true); setErrorMsg(""); }}>
                Log in here
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default Auth;
