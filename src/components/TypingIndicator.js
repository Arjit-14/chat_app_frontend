import React from 'react';

const TypingIndicator = ({ typingUsers, userId }) => {
  const others = typingUsers.filter((u) => u.userId !== userId);

  if (others.length === 0) return null;

  const getDisplayName = (u) => u.username || (u.email ? u.email.split('@')[0] : "Unknown");

  const text = others.length === 1 
    ? `${getDisplayName(others[0])} is typing`
    : `${others.length} people are typing`;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "var(--accent)" }}>
      <span style={{ fontWeight: "600" }}>{text}</span>
      <div style={{ display: "flex", gap: "3px", alignItems: "center" }}>
        <span className="typing-dot"></span>
        <span className="typing-dot"></span>
        <span className="typing-dot"></span>
      </div>
    </div>
  );
};

export default TypingIndicator;