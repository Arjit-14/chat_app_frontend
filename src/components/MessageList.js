import { useEffect, useRef } from "react";
import MessageItem from "./MessageItem";

const formatMessageDate = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return "Today";
  } else if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  } else {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
};

const MessageList = ({ chat, userId }) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  let lastDate = "";

  return (
    <div
      style={{
        flex: 1,
        overflowY: "auto",
        padding: "24px",
      }}
    >
      {chat.map((msg, index) => {
        const messageDate = formatMessageDate(msg.createdAt);
        const showDate = messageDate !== lastDate;
        lastDate = messageDate;

        return (
          <div key={msg._id || index}>
            {showDate && (
              <div style={{
                display: "flex",
                justifyContent: "center",
                margin: "24px 0 16px 0"
              }}>
                <span style={{
                  background: "rgba(255,255,255,0.05)",
                  color: "var(--text-secondary)",
                  padding: "4px 12px",
                  borderRadius: "100px",
                  fontSize: "11px",
                  fontWeight: "600",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  backdropFilter: "blur(4px)"
                }}>
                  {messageDate}
                </span>
              </div>
            )}
            <MessageItem
              msg={msg}
              isMe={msg.user?._id?.toString() === userId}
            />
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;