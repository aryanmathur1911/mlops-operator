import express from "express"
import http from "http"
import { Server } from "socket.io"
import cors from "cors"
import axios from "axios"

import { generateMetrics } from "./services/metricGenerator"
import { injectDrift } from "./services/featureStore"
import { operatorDecision } from "./services/operator"
import { getLogs } from "./services/logStore"

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// HTTP + Socket setup
const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: "*",
  },
})

const PORT = 3000

// =========================
// 🌐 API ROUTES
// =========================

// Health check
app.get("/", (_, res) => {
  res.send("MLOps Operator Backend Running 🚀")
})

// Inject drift into selected features
app.post("/inject-drift", (req, res) => {
  const { features } = req.body

  if (!features || !Array.isArray(features)) {
    return res.status(400).json({
      error: "features must be an array",
    })
  }

  injectDrift(features)

  console.log("Drift injected into:", features)

  res.json({
    message: "Drift injected successfully",
    features,
  })
})

// =========================
// 🔌 SOCKET.IO CONNECTION
// =========================

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id)

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id)
  })
})

// =========================
// 🔁 LIVE METRIC STREAM
// =========================

setInterval(async () => {
  const metrics = generateMetrics()

  try {
    const response = await axios.post("http://localhost:8000/predict", {
      accuracy: metrics.accuracy,
      drift: metrics.drift,
      latency: metrics.latency,
    })

    const { status, risk, explanation } = response.data;

    const decision = operatorDecision(risk, metrics.drift)

    const enriched = {
      ...metrics,
      status,
      risk,
      explanation,
      action: decision.action,
      message: decision.message,
      logs: getLogs(),
    }

    io.emit("metrics", enriched)

  } catch (err) {
    console.error("ML error", err)
    io.emit("metrics", metrics)
  }
}, 2000)

// =========================
// 🚀 START SERVER
// =========================

server.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`)
})