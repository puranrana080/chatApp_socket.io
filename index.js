const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);
app.use(express.static(path.join(__dirname, "public")));

const io = new Server(server);

let onlineUsers = {};

app.get("/", (req, res) => {
  res.sendFile(path.join("index.html"));
});

io.on("connection", (socket) => {
  // When user sends their name
  socket.on("setName", (name) => {
    socket.data.username = name; // store username in socket
    onlineUsers[socket.id] = name;

    io.emit("msgFromBackend", `${name} joined the chat`);
    io.emit("updateOnlineUsers", Object.values(onlineUsers));
  });

  // Handle normal chat message
  socket.on("msgFromFrontend", (msg) => {
    const name = socket.data.username || "Anonymous";
    io.emit("msgFromBackend", `${name}: ${msg}`);
  });

  // When user disconnects
  socket.on("disconnect", () => {
    const name = socket.data.username || "A user";
    delete onlineUsers[socket.id];

    io.emit("msgFromBackend", `${name} left the chat`);
    io.emit("updateOnlineUsers", Object.values(onlineUsers));
  });
});

server.listen(3000, () => {
  console.log(`Server is listening on http://localhost:3000`);
});
