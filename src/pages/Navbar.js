import { Link, useLocation } from "react-router-dom";
import React from "react";
import { getUserFromToken } from "../utils/getUser";

const Navbar = () => {
  const user = getUserFromToken();
  const location = useLocation();

  const nameToDisplay = user?.username || (user?.email ? user.email.split('@')[0] : "User");

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const navLinkStyle = (path) => ({
    textDecoration: "none",
    color: isActive(path) ? "var(--text-primary)" : "var(--text-secondary)",
    fontWeight: isActive(path) ? "600" : "500",
    transition: "color 0.2s ease",
    padding: "8px 12px",
    borderRadius: "6px",
    background: isActive(path) ? "rgba(255,255,255,0.05)" : "transparent"
  });

  return (
    <div style={{ 
      display: "flex", 
      justifyContent: "space-between",
      alignItems: "center",
      padding: "16px 32px", 
      background: "var(--bg-card)",
      backdropFilter: "blur(12px)",
      WebkitBackdropFilter: "blur(12px)",
      borderBottom: "1px solid var(--border)",
      position: "sticky",
      top: 0,
      zIndex: 100
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ 
          width: "32px", 
          height: "32px", 
          borderRadius: "8px", 
          background: "var(--accent-gradient)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: "bold",
          fontSize: "18px"
        }}>
          💬
        </div>
        <span style={{ fontSize: "18px", fontWeight: "700", letterSpacing: "-0.5px" }}>ChatVerse</span>
      </div>

      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        {user ? (
          <>
            <Link to="/" style={navLinkStyle("/")}>Chat</Link>
            
            <div style={{ 
              width: "1px", 
              height: "20px", 
              background: "var(--border)", 
              margin: "0 12px" 
            }} />
            
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.05)", padding: "4px 12px 4px 4px", borderRadius: "20px" }}>
                <div style={{
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  background: user.avatarColor || "var(--accent)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "12px",
                  fontWeight: "bold",
                  color: "#fff"
                }}>
                  {nameToDisplay.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize: "13px", color: "var(--text-primary)", fontWeight: "500" }}>
                  {nameToDisplay}
                </span>
              </div>
              <button 
                onClick={handleLogout} 
                style={{ 
                  cursor: "pointer", 
                  background: "rgba(255, 117, 76, 0.1)", 
                  border: "1px solid rgba(255, 117, 76, 0.2)", 
                  color: "var(--danger)", 
                  padding: "6px 14px",
                  borderRadius: "6px",
                  fontSize: "13px",
                  fontWeight: "600",
                  transition: "all 0.2s"
                }}
                onMouseOver={(e) => e.target.style.background = "rgba(255, 117, 76, 0.2)"}
                onMouseOut={(e) => e.target.style.background = "rgba(255, 117, 76, 0.1)"}
              >
                Logout
              </button>
            </div>
          </>
        ) : (
          <>
            <Link to="/login" style={navLinkStyle("/login")}>Login</Link>
            <Link to="/signup" style={navLinkStyle("/signup")}>Signup</Link>
          </>
        )}
      </div>
    </div>
  );
};

export default Navbar;
