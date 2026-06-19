# 💬 Halo — Real-Time Chat App

A real-time group chat application built with **Node.js**, **Express**, and **Socket.IO**.

---

## Features

- ✅ Real-time messaging with Socket.IO WebSockets
- ✅ 3 chat rooms: `#general`, `#design`, `#tech`
- ✅ Live typing indicators
- ✅ Online user list (per room)
- ✅ Message reactions (👍 ❤️ 😂 🔥 🎉)
- ✅ Emoji picker
- ✅ Message history (last 50 per room)
- ✅ Join/leave notifications
- ✅ Auto-assigned user color & avatar emoji
- ✅ Clean, minimal light UI

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the server

```bash
node server.js
```

### 3. Open in browser

```
http://localhost:3000
```

> Open in **multiple browser tabs** to simulate multiple users chatting in real time.

---

## Project Structure

```
chat-app/
├── server.js          # Node.js + Socket.IO backend
├── package.json
└── public/
    └── index.html     # Full frontend (HTML + CSS + JS)
```

---

## Tech Stack

| Layer     | Tech                    |
|-----------|-------------------------|
| Runtime   | Node.js                 |
| Framework | Express 4               |
| WebSocket | Socket.IO 4             |
| Frontend  | Vanilla HTML/CSS/JS     |
| Fonts     | DM Sans + DM Mono       |

---

## Socket Events

| Event           | Direction         | Payload                        |
|-----------------|-------------------|--------------------------------|
| `join`          | Client → Server   | `{ username, room }`           |
| `switch_room`   | Client → Server   | `{ room }`                     |
| `chat_message`  | Client → Server   | `{ text }`                     |
| `typing`        | Client → Server   | `{ isTyping }`                 |
| `reaction`      | Client → Server   | `{ msgId, emoji }`             |
| `message`       | Server → Client   | Message object                 |
| `history`       | Server → Client   | Array of messages              |
| `online_users`  | Server → Client   | Array of user objects          |
| `typing`        | Server → Client   | `{ username, isTyping }`       |
| `reaction`      | Server → Client   | `{ msgId, emoji, username }`   |
| `user_info`     | Server → Client   | `{ color, avatar }`            |
