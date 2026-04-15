const MessageItem = ({ msg, isMe }) => {
  const senderColor = isMe ? "#fff" : (msg.user?.avatarColor || "#9F8BEB");
  const nameToDisplay = msg.user?.username || msg.user?.email?.split('@')[0] || "Unknown";
  const initial = nameToDisplay.charAt(0).toUpperCase();

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isMe ? "flex-end" : "flex-start",
        marginBottom: "16px",
        gap: "10px",
        alignItems: "flex-end"
      }}
    >
      {!isMe && (
        <div style={{
          width: "28px",
          height: "28px",
          borderRadius: "50%",
          background: msg.user?.avatarColor || "var(--accent)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "12px",
          fontWeight: "bold",
          color: "#fff",
          flexShrink: 0,
          marginBottom: "4px"
        }}>
          {initial}
        </div>
      )}

      <div
        style={{
          maxWidth: "75%",
          minWidth: "120px",
          padding: "10px 14px",
          borderRadius: "14px",
          borderBottomRightRadius: isMe ? "4px" : "14px",
          borderBottomLeftRadius: !isMe ? "4px" : "14px",
          background: isMe ? "var(--accent)" : "rgba(255,255,255,0.08)",
          color: "var(--text-primary)",
          boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
        }}
      >
        {!isMe && (
          <div style={{ fontSize: "12px", fontWeight: "600", color: senderColor, marginBottom: "4px" }}>
            {nameToDisplay}
          </div>
        )}

        <div style={{ fontSize: "15px", lineHeight: "1.4" }}>{msg.text}</div>

        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 5, marginTop: "6px" }}>
          <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.6)" }}>
            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>

          {isMe && (
            <span style={{ fontSize: "11px", color: msg.status === "seen" ? "#61d2b4" : "rgba(255,255,255,0.5)" }}>
              {msg.status === "sent" && "✓"}
              {msg.status === "delivered" && "✓✓"}
              {msg.status === "seen" && "✓✓"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageItem;