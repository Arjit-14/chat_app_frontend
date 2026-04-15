import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import useSocket from "../hooks/useSocket";
import { getUserFromToken } from "../utils/getUser";

import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import OnlineUsers from "./OnlineUsers";
import TypingIndicator from "./TypingIndicator";

const ChatContainer = () => {
  const [chat, setChat] = useState([]);
  const [message, setMessage] = useState("");
  const [activeRoom, setActiveRoom] = useState("");
  const [roomInput, setRoomInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSidebar, setShowSidebar] = useState(false);
  const [allUsers, setAllUsers] = useState([]);

  const [isFetching, setIsFetching] = useState(false);
  const [isConnected, setIsConnected] = useState(true);

  const [savedRooms, setSavedRooms] = useState(() => {
    return JSON.parse(localStorage.getItem("savedRooms")) || ["general"];
  });

  const [typingUsers, setTypingUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);

  const user = getUserFromToken();
  const socket = useSocket(localStorage.getItem("token"));

  useEffect(() => {
    localStorage.setItem("savedRooms", JSON.stringify(savedRooms));
  }, [savedRooms]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
        const res = await axios.get(`${API_URL}/users`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        setAllUsers(res.data);
      } catch (err) {
        console.error("Failed to fetch users", err);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!socket) return;

    socket.on("connect", () => {
      setIsConnected(true);
      toast.success("Connected securely to ChatVerse", { id: "socket_status" });
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
      toast.error("Server connection lost...", { id: "socket_status" });
    });

    socket.on("receive_message", (data) => {
      setChat((prev) => {
        if (data.room === activeRoom) {
          return [...prev, data];
        }
        return prev;
      });

      if (data.user?._id !== user?.id) {
        if (data.status === "sent") {
          socket.emit("message_delivered", { messageId: data._id });
        }
      }
    });

    socket.on("online_users", setOnlineUsers);

    socket.on("user_typing", (data) => {
      setTypingUsers((prev) =>
        prev.find((u) => u.userId === data.userId) ? prev : [...prev, data]
      );
    });

    socket.on("user_stop_typing", (data) => {
      setTypingUsers((prev) => prev.filter((u) => u.userId !== data.userId));
    });

    socket.on("message_status_update", (updated) => {
      setChat((prev) => prev.map((m) => (m._id === updated._id ? updated : m)));
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("receive_message");
      socket.off("online_users");
      socket.off("user_typing");
      socket.off("user_stop_typing");
      socket.off("message_status_update");
    };
  }, [socket, activeRoom, user?.id]);

  useEffect(() => {
    if (activeRoom) {
      joinRoom(activeRoom);
      setShowSidebar(false); // Auto-close sidebar on mobile after selecting
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRoom]);

  const sendMessage = () => {
    if (!message.trim() || !activeRoom || !isConnected) return;
    socket.emit("send_message", { room: activeRoom, text: message });
    setMessage("");
  };

  const joinRoom = async (roomName) => {
    if (!socket || !roomName) return;

    socket.emit("join_room", roomName);

    setIsFetching(true);
    try {
      const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
      const res = await axios.get(`${API_URL}/messages/${roomName}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setChat(res.data);

      res.data.forEach((msg) => {
        if (msg.user?._id !== user?.id && msg.status !== "seen") {
          socket.emit("message_seen", { messageId: msg._id });
        }
      });
    } catch (err) {
      console.error("Failed to fetch messages for room", err);
      toast.error(`Failed to load #${roomName} history.`, { id: "fetch_error" });
    } finally {
      setIsFetching(false);
    }
  };

  const handleAddRoom = (e) => {
    e.preventDefault();
    if (roomInput.trim() && !savedRooms.includes(roomInput.trim())) {
      setSavedRooms([...savedRooms, roomInput.trim()]);
    }
    setActiveRoom(roomInput.trim());
    setRoomInput("");
  };

  const handleCreateDM = (targetUserId) => {
    if (!user?.id || !targetUserId) return;
    const sortedIds = [user.id, targetUserId].sort();
    const dmRoom = `DM_${sortedIds[0]}_${sortedIds[1]}`;
    setActiveRoom(dmRoom);
  };

  // Filter messages securely based on user query
  const filteredChat = useMemo(() => {
    if (!searchQuery.trim()) return chat;
    return chat.filter(msg =>
      msg.text.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [chat, searchQuery]);

  const formatLastSeen = (dateString) => {
    if (!dateString) return "Last seen: Unknown";
    const date = new Date(dateString);
    const now = new Date();

    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return "Last seen just now";

    const diffInMinutes = Math.floor(diffInSeconds / 60);

    if (diffInMinutes < 60) return `Last seen ${diffInMinutes}m ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);

    if (diffInHours < 24) return `Last seen ${diffInHours}h ago`;

    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInDays < 7) return `Last seen ${diffInDays}d ago`;

    return `Last seen on ${date.toLocaleDateString()}`;
  };

  const renderChatHeader = () => {
    if (activeRoom.startsWith("DM_")) {
      const parts = activeRoom.split("_");
      const targetUserId = parts[1] === user?.id ? parts[2] : parts[1];
      const targetUser = allUsers.find(u => u._id === targetUserId);
      let isOnlineCheck = false;
      if (targetUser) {
        isOnlineCheck = onlineUsers.some(u => u.email === targetUser.email);
      }

      if (targetUserId === user?.id) {
        return (
          <>
            <h2 style={{ margin: 0, fontSize: "20px", color: "var(--text-primary)" }}>Saved Messages</h2>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>(You)</div>
          </>
        );
      }

      if (targetUser) {
        return (
          <>
            <h2 style={{ margin: 0, fontSize: "20px", color: "var(--text-primary)" }}>{targetUser.username || targetUser.email.split('@')[0]}</h2>
            <div style={{ fontSize: "12px", color: isOnlineCheck ? "var(--accent)" : "var(--text-secondary)", marginTop: "4px" }}>
              {isOnlineCheck ? "● Online" : formatLastSeen(targetUser.lastSeen)}
            </div>
          </>
        );
      }
    }
    return <h2 style={{ margin: 0, fontSize: "20px", color: "var(--text-primary)" }}># {activeRoom}</h2>;
  };

  return (
    <div style={{ display: "flex", height: "calc(100vh - 73px)", overflow: "hidden", position: "relative" }}>

      {/* Mobile Sidebar Overlay */}
      {showSidebar && (
        <div
          onClick={() => setShowSidebar(false)}
          style={{
            position: "absolute",
            top: 0, left: 0, right: 0, bottom: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 40
          }}
        />
      )}

      {/* Sidebar */}
      <div className={`sidebar ${showSidebar ? "open" : ""}`}>
        <h3 style={{ margin: "0 0 16px 0", fontSize: "13px", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "1px" }}>
          Channels
        </h3>

        <form onSubmit={handleAddRoom} style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
          <input
            value={roomInput}
            onChange={(e) => setRoomInput(e.target.value)}
            placeholder="New room..."
            className="input-field"
            style={{ padding: "8px 12px", fontSize: "13px" }}
          />
          <button type="submit" className="btn-primary" style={{ width: "auto", padding: "8px 12px", fontSize: "12px" }}>+</button>
        </form>

        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "4px" }}>
          {savedRooms.map((r) => (
            <div
              key={r}
              onClick={() => setActiveRoom(r)}
              style={{
                padding: "10px 12px",
                borderRadius: "8px",
                cursor: "pointer",
                background: activeRoom === r ? "rgba(108, 93, 211, 0.15)" : "transparent",
                color: activeRoom === r ? "var(--text-primary)" : "var(--text-secondary)",
                fontWeight: activeRoom === r ? "600" : "500",
                transition: "all 0.2s"
              }}
              onMouseOver={(e) => activeRoom !== r && (e.currentTarget.style.background = "rgba(255,255,255,0.03)")}
              onMouseOut={(e) => activeRoom !== r && (e.currentTarget.style.background = "transparent")}
            >
              # {r}
            </div>
          ))}
        </div>

        <div style={{ marginTop: "20px", borderTop: "1px solid var(--border)", paddingTop: "16px" }}>
          <h3 style={{ margin: "0 0 12px 0", fontSize: "13px", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "1px" }}>
            Direct Messages
          </h3>
          <div style={{ maxHeight: "150px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "2px" }}>
            {allUsers.map((u) => {
              const sortedIds = [user?.id, u._id].sort();
              const dmRoom = `DM_${sortedIds[0]}_${sortedIds[1]}`;
              const isMe = u._id === user?.id;

              return (
                <div
                  key={u._id}
                  onClick={() => handleCreateDM(u._id)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: "8px",
                    cursor: "pointer",
                    background: activeRoom === dmRoom ? "rgba(108, 93, 211, 0.15)" : "transparent",
                    color: activeRoom === dmRoom ? "var(--text-primary)" : "var(--text-secondary)",
                    fontWeight: activeRoom === dmRoom ? "600" : "500",
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}
                  onMouseOver={(e) => activeRoom !== dmRoom && (e.currentTarget.style.background = "rgba(255,255,255,0.03)")}
                  onMouseOut={(e) => activeRoom !== dmRoom && (e.currentTarget.style.background = "transparent")}
                >
                  <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: u.avatarColor || "#6C5DD3", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: "bold" }}>
                    {u.username ? u.username.substring(0, 2).toUpperCase() : u.email.substring(0, 2).toUpperCase()}
                  </div>
                  <span style={{ fontSize: "13px" }}>{u.username || u.email.split('@')[0]} {isMe && "(You)"}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ marginTop: "20px", borderTop: "1px solid var(--border)", paddingTop: "16px" }}>
          <OnlineUsers users={onlineUsers} />
        </div>
      </div>

      {/* Main Chat Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "var(--bg-primary)", position: "relative" }}>

        {!isConnected && (
          <div style={{ background: "var(--danger)", color: "#fff", textAlign: "center", padding: "6px", fontSize: "12px", fontWeight: "600" }}>
            Disconnected from servers. Reconnecting to ChatVerse...
          </div>
        )}

        {activeRoom ? (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 24px", borderBottom: "1px solid var(--border)", background: "rgba(23, 24, 33, 0.6)", backdropFilter: "blur(10px)", zIndex: 10 }}>

              <div style={{ display: "flex", alignItems: "center" }}>
                <button
                  className="mobile-menu-btn"
                  onClick={() => setShowSidebar(true)}
                >
                  ☰
                </button>
                <div>
                  {renderChatHeader()}
                  <TypingIndicator typingUsers={typingUsers} userId={user?.id} />
                </div>
              </div>

              <input
                type="text"
                placeholder="Search..."
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

            </div>

            {isFetching ? (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "var(--text-secondary)" }}>
                <div style={{ width: "24px", height: "24px", border: "3px solid transparent", borderTop: "3px solid var(--accent)", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: "12px" }}></div>
                <div style={{ fontSize: "13px" }}>Loading messages...</div>
              </div>
            ) : (
              <MessageList chat={filteredChat} userId={user?.id} />
            )}

            <div style={{ padding: "16px 24px", borderTop: "1px solid var(--border)", background: "var(--bg-primary)" }}>
              <MessageInput
                message={message}
                setMessage={setMessage}
                sendMessage={sendMessage}
                socket={socket}
                room={activeRoom}
              />
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyItems: "center", color: "var(--text-secondary)", flexDirection: "column", alignContent: "center", justifyContent: "center" }}>
            <button
              className="mobile-menu-btn"
              style={{ position: "absolute", top: "20px", left: "20px" }}
              onClick={() => setShowSidebar(true)}
            >
              ☰ Menu
            </button>
            <div style={{ fontSize: "40px", marginBottom: "16px" }}>👋</div>
            <p>Select or create a channel to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatContainer;