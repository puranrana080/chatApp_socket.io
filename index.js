const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);
app.use(express.static(path.join(__dirname, "public")));

const io = new Server(server);

app.get("/", (req, res) => {
  res.sendFile(path.join("index.html"));
});

io.on("connection", (socket) => {
  socket.on("msgFromFrontend", (data) => {
    io.emit("msgFromBackend",data);
  });
});

server.listen(3000, () => {
  console.log(`Server is listening on http://localhost:3000`);
});
