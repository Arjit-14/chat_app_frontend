import { useRef, useState } from "react";
import EmojiPicker from "emoji-picker-react";

const MessageInput = ({
  message,
  setMessage,
  sendMessage,
  socket,
  room,
}) => {
  const typingTimeout = useRef(null);
  const [showEmoji, setShowEmoji] = useState(false);

  const handleChange = (e) => {
    setMessage(e.target.value);

    if (!socket) return;

    socket.emit("typing", { room });

    clearTimeout(typingTimeout.current);

    typingTimeout.current = setTimeout(() => {
      socket.emit("stop_typing", { room });
    }, 1000);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      sendMessage();
      setShowEmoji(false);
    }
  };

  const onEmojiClick = (emojiData) => {
    setMessage((prev) => prev + emojiData.emoji);
  };

  return (
    <div style={{ position: "relative" }}>
      {showEmoji && (
        <div style={{ position: "absolute", bottom: "60px", left: "0", zIndex: 100 }}>
          <EmojiPicker 
            onEmojiClick={onEmojiClick} 
            theme="dark" 
            autoFocusSearch={false}
            searchDisabled={true}
            skinTonesDisabled={true}
            height={350}
            width={300}
          />
        </div>
      )}
      
      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        <button 
          onClick={() => setShowEmoji((prev) => !prev)}
          style={{ 
            background: showEmoji ? "rgba(255,255,255,0.1)" : "transparent",
            border: "none", 
            fontSize: "22px", 
            cursor: "pointer", 
            padding: "8px",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background 0.2s"
          }}
          title="Add Emoji"
        >
          😀
        </button>

        <input
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="input-field"
          style={{ flex: 1, padding: "14px 18px", borderRadius: "100px" }}
        />
        
        <button 
          onClick={() => {
            sendMessage();
            setShowEmoji(false);
          }} 
          className="btn-primary" 
          style={{ width: "auto", borderRadius: "100px", padding: "0 24px" }}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default MessageInput;