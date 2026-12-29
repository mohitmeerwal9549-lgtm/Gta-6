const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_, res) => res.json({ ok: true, game: "Neon City Online" }));

const players = new Map();
io.on("connection", socket => {
  const player = {
    id: socket.id,
    name: "Player-" + socket.id.slice(0, 4),
    x: (Math.random() - .5) * 18,
    z: (Math.random() - .5) * 18,
    rot: 0,
    color: ["#42d9ff", "#ff5c9a", "#b5ff62", "#ffc857", "#a78bfa"][Math.floor(Math.random()*5)]
  };
  players.set(socket.id, player);
  socket.emit("welcome", { id: socket.id, players: [...players.values()] });
  socket.broadcast.emit("playerJoined", player);

  socket.on("move", data => {
    const p = players.get(socket.id);
    if (!p || !data) return;
    p.x = Math.max(-115, Math.min(115, Number(data.x) || 0));
    p.z = Math.max(-115, Math.min(115, Number(data.z) || 0));
    p.rot = Number(data.rot) || 0;
    socket.broadcast.emit("playerMoved", p);
  });

  socket.on("chat", msg => {
    if (typeof msg !== "string") return;
    const clean = msg.trim().slice(0, 120);
    if (clean) io.emit("chat", { name: player.name, text: clean });
  });

  socket.on("disconnect", () => {
    players.delete(socket.id);
    io.emit("playerLeft", socket.id);
  });
});

server.listen(PORT, () => console.log(`Neon City Online running on ${PORT}`));
