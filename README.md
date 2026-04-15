# ChatVerse — Real-Time Chat Application

A full-stack real-time chat application built with **React**, **Node.js**, **Socket.IO**, and **MongoDB**. Features group channels, private 1-on-1 direct messaging, self-chat (saved messages), real-time typing indicators, message delivery/read receipts, emoji support, and a premium dark-mode UI.

---

## ✨ Features

### Authentication & Security
- **JWT-based authentication** — Signup, login, and token-based session management
- **Protected routes** — `PrivateRoute` guards the chat page; unauthenticated users are redirected to `/login`
- **Auth middleware** — All REST API endpoints (`/messages`, `/users`) are protected with a `Bearer` token middleware
- **Socket-level auth** — Socket.IO connections are verified via JWT in the handshake before any events are allowed
- **DM room authorization** — Both socket events (`join_room`, `send_message`) and REST endpoints verify that only the two participants of a DM room can access it
- **Environment-based secrets** — JWT secret and MongoDB URI are read from `.env` (with `.env.example` provided)

### Real-Time Messaging
- **Socket.IO powered** — Instant message delivery via persistent WebSocket connections
- **Group channels** — Create and join named chat rooms (e.g., `#general`, `#random`)
- **Private direct messages (DM)** — Click any user to start a secure 1-on-1 conversation. Room IDs are deterministically generated from sorted user IDs (`DM_<id1>_<id2>`) ensuring both parties always land in the same room
- **Self-chat / Saved Messages** — Click your own name to open a personal notepad space
- **Message delivery receipts** — Three-tier status tracking: **Sent** (✓), **Delivered** (✓✓), **Seen** (✓✓ green)
- **Real-time typing indicators** — Animated bouncing dots show when another user is typing
- **Online presence** — Live list of currently connected users with green status dots
- **Last seen timestamps** — Offline users display relative timestamps ("Last seen 5m ago") persisted in MongoDB

### UI / UX
- **Premium dark-mode design** — Custom CSS design system with CSS variables, glassmorphism cards, gradient accents, and Inter font
- **Responsive layout** — Sidebar collapses into a slide-out drawer on mobile (≤768px) with backdrop overlay
- **Date separators** — Messages are grouped by date with "Today", "Yesterday", or formatted date labels
- **In-chat search** — Filter messages in the current room by keyword
- **Emoji picker** — Inline emoji picker (dark-themed) via `emoji-picker-react`
- **Toast notifications** — Non-intrusive connection status and error feedback via `react-hot-toast`
- **Loading states** — Spinner while fetching message history
- **Reconnection banner** — Visual feedback when the WebSocket connection drops
- **Error boundary** — Graceful crash recovery UI wrapping the entire app

### User Profiles
- **Usernames** — Set a display name on signup, shown in messages and sidebar
- **Color-coded avatars** — Random avatar color assigned on signup, displayed as initial-based circles
- **Fallback handling** — Older accounts without usernames gracefully fall back to email prefix

---

## 🏗️ Architecture

```
chat/
├── backend/                    # Express + Socket.IO server
│   ├── config/
│   │   └── db.js               # MongoDB connection (Mongoose)
│   ├── controllers/
│   │   ├── authController.js   # Signup & Login (bcrypt + JWT)
│   │   └── messageController.js# GET messages with DM auth check
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT verification for REST routes
│   ├── models/
│   │   ├── Users.js            # User schema (email, password, username, avatarColor, lastSeen)
│   │   └── Message.js          # Message schema (room, text, user ref, status, createdAt)
│   ├── routes/
│   │   ├── authRoutes.js       # POST /signup, POST /login
│   │   ├── messageRoutes.js    # GET /messages/:room
│   │   └── userRoutes.js       # GET /users (all registered users)
│   ├── sockets/
│   │   └── socketHandler.js    # Socket.IO event handlers (join, send, typing, disconnect, delivery/seen receipts)
│   ├── app.js                  # Express app setup, middleware, route mounting
│   ├── server.js               # HTTP server + Socket.IO initialization
│   ├── .env.example            # Environment variable template
│   └── package.json
│
├── frontend/                   # React (Create React App)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatContainer.js    # Main chat orchestrator (sidebar, rooms, DMs, messages)
│   │   │   ├── MessageList.js      # Scrollable message list with date separators
│   │   │   ├── MessageItem.js      # Individual message bubble with avatar, timestamp, receipts
│   │   │   ├── MessageInput.js     # Input bar with emoji picker and typing events
│   │   │   ├── OnlineUsers.js      # Online users list with avatars and green dots
│   │   │   ├── TypingIndicator.js  # Animated typing dots
│   │   │   └── ErrorBoundary.js    # React error boundary with recovery UI
│   │   ├── hooks/
│   │   │   └── useSocket.js        # Custom hook for Socket.IO connection management
│   │   ├── pages/
│   │   │   ├── Login.js            # Login page with validation and error display
│   │   │   ├── Signup.js           # Signup page with username, email, password
│   │   │   ├── Chat.js             # Chat page wrapper
│   │   │   ├── Navbar.js           # Sticky navbar with user info and logout
│   │   │   └── PrivateRoute.js     # Auth guard component
│   │   ├── utils/
│   │   │   └── getUser.js          # JWT decode utility
│   │   ├── App.js                  # Router, Toaster, ErrorBoundary setup
│   │   └── index.css               # Global design system (CSS variables, glassmorphism, animations)
│   └── package.json
│
└── README.md
```

---

## 🛠️ Tech Stack

| Layer      | Technology                                                        |
|------------|-------------------------------------------------------------------|
| Frontend   | React 19, React Router v7, Axios, Socket.IO Client, emoji-picker-react, react-hot-toast, jwt-decode |
| Backend    | Node.js, Express 5, Socket.IO 4, Mongoose 9, bcryptjs, jsonwebtoken |
| Database   | MongoDB (Atlas or local)                                          |
| Auth       | JWT (JSON Web Tokens) + bcrypt password hashing                   |
| Styling    | Vanilla CSS with CSS custom properties, Inter (Google Fonts)      |
| Real-Time  | Socket.IO (WebSocket with automatic fallback)                     |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18+)
- **MongoDB** — A running MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone the repository

```bash
git clone https://github.com/your-username/chatverse.git
cd chatverse
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file (use `.env.example` as reference):

```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/chatverse
JWT_SECRET=your_secure_random_secret
PORT=5000
```

Start the backend:

```bash
node server.js
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Optionally create a `.env` file:

```env
REACT_APP_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm start
```

The app will open at `http://localhost:3000`.

---

## 🔌 API Endpoints

| Method | Endpoint           | Auth Required | Description                      |
|--------|--------------------|:------------:|----------------------------------|
| POST   | `/signup`          | No           | Register a new user              |
| POST   | `/login`           | No           | Authenticate and receive JWT     |
| GET    | `/messages/:room`  | Yes          | Fetch message history for a room |
| GET    | `/users`           | Yes          | Fetch all registered users       |

## 🔌 Socket.IO Events

| Event (Client → Server)  | Payload                    | Description                          |
|---------------------------|----------------------------|--------------------------------------|
| `join_room`              | `room` (string)            | Join a channel or DM room            |
| `send_message`           | `{ room, text }`           | Send a message to a room             |
| `typing`                 | `{ room }`                 | Notify room that user is typing      |
| `stop_typing`            | `{ room }`                 | Notify room that user stopped typing |
| `message_delivered`      | `{ messageId }`            | Mark message as delivered             |
| `message_seen`           | `{ messageId }`            | Mark message as seen                  |

| Event (Server → Client)  | Payload                    | Description                          |
|---------------------------|----------------------------|--------------------------------------|
| `receive_message`        | Message object (populated) | New message in a joined room         |
| `online_users`           | Array of user objects      | Updated list of online users         |
| `user_typing`            | `{ userId, email, username }` | Someone is typing in your room    |
| `user_stop_typing`       | `{ userId }`               | Someone stopped typing               |
| `message_status_update`  | Updated message object     | Delivery/seen receipt update         |

---

## 🔒 Security Model

1. **Passwords** are hashed with `bcryptjs` (10 salt rounds) before storage
2. **JWT tokens** are signed with a server-side secret and expire after 10 hours
3. **Socket connections** are authenticated via JWT in the handshake — unauthenticated sockets are rejected
4. **DM privacy** is enforced at three layers:
   - **REST**: `messageController` checks that `req.user.id` matches one of the two IDs in a `DM_` room before returning messages
   - **Socket join**: `socketHandler` blocks `join_room` for `DM_` rooms where the user is not a participant
   - **Socket send**: `socketHandler` blocks `send_message` for `DM_` rooms where the user is not a participant
5. **Environment variables** keep secrets out of source code (`.env.example` provided, `.env` is gitignored)

---

## 📸 Key Screens

| Screen | Description |
|--------|-------------|
| **Login / Signup** | Glassmorphism card with gradient backgrounds, form validation, inline error display |
| **Chat — Channels** | Sidebar with room list, create room input, active room highlighting |
| **Chat — Direct Messages** | User list with avatar initials, online/last-seen status in header |
| **Chat — Messages** | Color-coded bubbles, sender avatars, date separators, time-only timestamps, delivery receipts |
| **Mobile View** | Sidebar slides in as drawer overlay, full-width chat area |

---

## 📝 License

This project is for educational and portfolio purposes.
