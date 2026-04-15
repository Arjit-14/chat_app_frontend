const OnlineUsers = ({ users }) => {
  return (
    <div>
      <h3 style={{ margin: "0 0 12px 0", fontSize: "12px", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "1px" }}>
        Online — {users.length}
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {users.map((u) => {
          const nameToDisplay = u.username || u.email?.split('@')[0] || "Unknown";
          return (
            <div key={u.socketId} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "var(--text-primary)", fontWeight: "500" }}>
              <div 
                style={{ 
                  width: "24px", 
                  height: "24px", 
                  borderRadius: "50%", 
                  background: u.avatarColor || "var(--accent)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "11px",
                  fontWeight: "bold",
                  color: "#fff",
                  position: "relative"
                }}
              >
                {nameToDisplay.charAt(0).toUpperCase()}
                <div style={{
                  position: "absolute",
                  bottom: "-2px",
                  right: "-2px",
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                  background: "#4CAF50",
                  border: "2px solid rgba(23, 24, 33, 1)"
                }} />
              </div>
              <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{nameToDisplay}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OnlineUsers;