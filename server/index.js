const express = require("express");
const cors = require("cors");
const http = require("http");
const { WebSocketServer } = require("ws");
const { AgentStore } = require("./agentStore");

const PORT = Number(process.env.PORT || 4000);
const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const store = new AgentStore();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/agents", (_req, res) => {
  res.json(store.snapshot());
});

app.post("/api/agents/update", (req, res) => {
  if (!req.body || typeof req.body !== "object") {
    return res.status(400).json({ error: "Invalid payload" });
  }

  const agent = store.upsert(req.body);
  return res.json({ ok: true, agent });
});

wss.on("connection", (socket) => {
  socket.send(JSON.stringify(store.snapshot()));
});

store.on("change", (snapshot) => {
  const payload = JSON.stringify(snapshot);

  for (const client of wss.clients) {
    if (client.readyState === 1) {
      client.send(payload);
    }
  }
});

server.listen(PORT, () => {
  console.log(`Agent monitor API listening on http://localhost:${PORT}`);
});
