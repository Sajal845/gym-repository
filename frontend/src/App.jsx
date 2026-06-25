import React, { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import Members from "./components/Members";
import Payments from "./components/Payments";
import Attendance from "./components/Attendance";
import Analytics from "./components/Analytics";
import Settings from "./components/Settings";
import Auth from "./components/Auth";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [gymName, setGymName] = useState(localStorage.getItem("gymName") || "Iron Forge Gym");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  // Authentication states
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [appLoading, setAppLoading] = useState(true);
  
  const [adminName, setAdminName] = useState("Admin User");
  const [adminRole, setAdminRole] = useState("Administrator");
  const [adminAvatar, setAdminAvatar] = useState(
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop"
  );

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  };

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.title = `${gymName} - Smart Gym Portal`;
  }, [gymName]);

  // Session recovery on load
  useEffect(() => {
    const checkAuthSession = async () => {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) {
        setAppLoading(false);
        return;
      }
      try {
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        const res = await axios.get("/api/auth/me");
        const user = res.data;
        setAdminName(user.username);
        setAdminRole(user.role);
        setAdminAvatar(user.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop");
        setIsLoggedIn(true);
      } catch (err) {
        console.error("Session restoration failed:", err);
        localStorage.removeItem("token");
        sessionStorage.removeItem("token");
        delete axios.defaults.headers.common["Authorization"];
      } finally {
        setAppLoading(false);
      }
    };
    checkAuthSession();
  }, []);

  const handleLoginSuccess = (user, token) => {
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    setAdminName(user.username);
    setAdminRole(user.role);
    setAdminAvatar(user.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop");
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    delete axios.defaults.headers.common["Authorization"];
    setIsLoggedIn(false);
    setActivePage("dashboard");
  };

  const renderActivePage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard search={search} setSearch={setSearch} setActivePage={setActivePage} />;
      case "members":
        return <Members search={search} />;
      case "payments":
        return <Payments search={search} />;
      case "attendance":
        return <Attendance search={search} />;
      case "analytics":
        return <Analytics search={search} />;
      case "settings":
        return (
          <Settings 
            gymName={gymName} 
            setGymName={(name) => {
              setGymName(name);
              localStorage.setItem("gymName", name);
            }} 
            adminName={adminName}
            setAdminName={(name) => {
              setAdminName(name);
            }}
            adminRole={adminRole}
            setAdminRole={(role) => {
              setAdminRole(role);
            }}
            adminAvatar={adminAvatar}
            setAdminAvatar={(avatar) => {
              setAdminAvatar(avatar);
            }}
          />
        );
      default:
        return <Dashboard search={search} setActivePage={setActivePage} />;
    }
  };

  if (appLoading) {
    return (
      <div className="auth-fullscreen-container" style={{ flexDirection: "column", gap: "20px" }}>
        <div className="auth-loading-spinner" style={{ width: "40px", height: "40px", borderWidth: "3px" }}></div>
        <div style={{ color: "white", fontSize: "16px", fontWeight: 500, letterSpacing: "1px" }}>LOADING PORTAL...</div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className={`app-container ${isSidebarCollapsed ? "collapsed" : ""}`}>
      {/* Left Sidebar */}
      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        gymName={gymName} 
        isCollapsed={isSidebarCollapsed} 
        adminName={adminName}
        adminRole={adminRole}
        adminAvatar={adminAvatar}
      />

      {/* Right Scrollable Panel */}
      <div className="main-content">
        {/* Top Navbar */}
        <Navbar 
          search={search} 
          setSearch={setSearch} 
          theme={theme} 
          toggleTheme={toggleTheme} 
          toggleSidebar={toggleSidebar}
          setActivePage={setActivePage}
          adminAvatar={adminAvatar}
          onLogout={handleLogout}
        />

        {/* Page Content Body */}
        <main className="page-body">
          <div className="page-header-row">
            <h1 className="page-title-heading">
              {activePage.charAt(0).toUpperCase() + activePage.slice(1)}
            </h1>
          </div>
          {renderActivePage()}
        </main>
      </div>
    </div>
  );
}

export default App;
