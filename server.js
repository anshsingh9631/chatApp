const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

app.use(express.static(path.join(__dirname)));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index(3).html"));
});

// In-memory store
const rooms = {
  general: { name: "General", messages: [] },
  design: { name: "Design", messages: [] },
  tech: { name: "Tech", messages: [] },
};
const onlineUsers = new Map(); // socketId -> { username, room, color, avatar }

const userColors = [
  "#6366f1", "#ec4899", "#f59e0b", "#10b981",
  "#3b82f6", "#8b5cf6", "#ef4444", "#06b6d4",
];
const userAvatars = ["🦊", "🐺", "🦁", "🐯", "🦅", "🦋", "🐉", "🦄", "🐸", "🦩"];

let colorIndex = 0;
let avatarIndex = 0;

function getTimestamp() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getRoomUsers(room) {
  return [...onlineUsers.values()].filter((u) => u.room === room);
}

io.on("connection", (socket) => {
  console.log(`[+] Socket connected: ${socket.id}`);

  // JOIN
  socket.on("join", ({ username, room }) => {
    const color = userColors[colorIndex++ % userColors.length];
    const avatar = userAvatars[avatarIndex++ % userAvatars.length];
    const user = { username, room, color, avatar, id: socket.id };
    onlineUsers.set(socket.id, user);

    socket.join(room);

    // Send history
    socket.emit("history", rooms[room]?.messages.slice(-50) || []);

    // Notify room
    const joinMsg = {
      type: "system",
      text: `${avatar} ${username} joined the room`,
      timestamp: getTimestamp(),
    };
    io.to(room).emit("message", joinMsg);

    // Send user info back
    socket.emit("user_info", { color, avatar });

    // Update online list
    io.to(room).emit("online_users", getRoomUsers(room));
  });

  // SWITCH ROOM
  socket.on("switch_room", ({ room }) => {
    const user = onlineUsers.get(socket.id);
    if (!user) return;

    // Leave old room
    socket.leave(user.room);
    const leaveMsg = {
      type: "system",
      text: `${user.avatar} ${user.username} left the room`,
      timestamp: getTimestamp(),
    };
    io.to(user.room).emit("message", leaveMsg);
    io.to(user.room).emit("online_users", getRoomUsers(user.room));

    // Join new room
    user.room = room;
    onlineUsers.set(socket.id, user);
    socket.join(room);

    socket.emit("history", rooms[room]?.messages.slice(-50) || []);

    const joinMsg = {
      type: "system",
      text: `${user.avatar} ${user.username} joined the room`,
      timestamp: getTimestamp(),
    };
    io.to(room).emit("message", joinMsg);
    io.to(room).emit("online_users", getRoomUsers(room));
  });

  // MESSAGE
  socket.on("chat_message", ({ text }) => {
    const user = onlineUsers.get(socket.id);
    if (!user || !text.trim()) return;

    const msg = {
      type: "chat",
      id: `${socket.id}-${Date.now()}`,
      username: user.username,
      avatar: user.avatar,
      color: user.color,
      text: text.trim(),
      timestamp: getTimestamp(),
    };

    if (rooms[user.room]) {
      rooms[user.room].messages.push(msg);
      if (rooms[user.room].messages.length > 200)
        rooms[user.room].messages.shift();
    }

    io.to(user.room).emit("message", msg);
  });

  // TYPING
  socket.on("typing", ({ isTyping }) => {
    const user = onlineUsers.get(socket.id);
    if (!user) return;
    socket.to(user.room).emit("typing", {
      username: user.username,
      isTyping,
    });
  });

  // REACTION
  socket.on("reaction", ({ msgId, emoji }) => {
    const user = onlineUsers.get(socket.id);
    if (!user) return;
    io.to(user.room).emit("reaction", { msgId, emoji, username: user.username });
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    const user = onlineUsers.get(socket.id);
    if (user) {
      const leaveMsg = {
        type: "system",
        text: `${user.avatar} ${user.username} left the room`,
        timestamp: getTimestamp(),
      };
      io.to(user.room).emit("message", leaveMsg);
      onlineUsers.delete(socket.id);
      io.to(user.room).emit("online_users", getRoomUsers(user.room));
    }
    console.log(`[-] Socket disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n✅ Chat server running at http://localhost:${PORT}\n`);
});
