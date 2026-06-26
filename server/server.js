const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

const roomUsers = {};

io.on("connection", (socket) => {
  console.log("User Connected:", socket.id);

  socket.on("join_room", (room) => {
    socket.join(room);
    socket.room = room;

    if (!roomUsers[room]) {
      roomUsers[room] = 0;
    }

    roomUsers[room]++;

    console.log("Room Users:", roomUsers);

    io.to(room).emit(
      "online_users",
      roomUsers[room]
    );
  });

  socket.on("send_message", (data) => {
    socket.to(data.room).emit(
      "receive_message",
      data
    );
  });

  socket.on("disconnect", () => {
    if (
      socket.room &&
      roomUsers[socket.room]
    ) {
      roomUsers[socket.room]--;

      io.to(socket.room).emit(
        "online_users",
        roomUsers[socket.room]
      );

      console.log(
        "Room Users:",
        roomUsers
      );
    }
  });
});

server.listen(5000, () => {
  console.log(
    "Server running on port 5000"
  );
});