import { useEffect, useState } from "react"
import { io } from "socket.io-client"
import LiveChart from "./components/LiveChart"

import { Toaster, toast } from "react-hot-toast"

const socket = io("http://localhost:3000")

type Log = {
  time: string
  message: string
}

type Metrics = {
  accuracy: number
  drift: number
  latency: number
  status?: string
  risk?: string
  action?: string
  message?: string
  explanation?: string
  logs?: Log[]
}

function App() {
  const [showLogs, setShowLogs] = useState(true)
  const [sidebarWidth, setSidebarWidth] = useState(300)
  const [isResizing, setIsResizing] = useState(false)

  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [history, setHistory] = useState<any[]>([])

  // 🔥 NEW: track previous state
  const [prevRisk, setPrevRisk] = useState<string | undefined>()
  const [prevAction, setPrevAction] = useState<string | undefined>()

  // Inject drift
  const injectDrift = async () => {
    await fetch("http://localhost:3000/inject-drift", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        features: ["income"],
      }),
    })

    // optional instant feedback
    toast("⚡ Drift injected", { icon: "🧪" })
  }

  useEffect(() => {
    socket.on("metrics", (data: Metrics) => {
      setMetrics(data)

      // 📊 update chart history
      setHistory((prev) => [
        ...prev.slice(-20),
        {
          time: new Date().toLocaleTimeString(),
          accuracy: data.accuracy,
          drift: data.drift,
        },
      ])

      // ================= TOAST LOGIC =================

      // 🚨 Risk change detection
      if (data.risk && data.risk !== prevRisk) {
        if (data.risk === "high") {
          toast.error("🚨 High Risk Detected!")
        } else if (data.risk === "low") {
          toast.success("✅ System Stable")
        }
        setPrevRisk(data.risk)
      }

      // 🔄 Action detection (avoid duplicates)
      if (data.action && data.action !== prevAction) {
        if (data.action === "retrain") {
          toast("🔄 Retraining Triggered", { icon: "⚙️" })
        } else if (data.action === "monitor") {
          toast("🟡 Monitoring system")
        }
        setPrevAction(data.action)
      }
    })

    return () => {
      socket.off("metrics")
    }
  }, [prevRisk, prevAction])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return
      setSidebarWidth(Math.max(200, e.clientX))
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseup", handleMouseUp)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isResizing])

  const getStatusColor = () => {
    if (!metrics?.risk) return "black"
    if (metrics.risk === "high") return "red"
    return "green"
  }

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <Toaster position="top-right" />

      {/* ================= MAIN DASHBOARD ================= */}
      <div
        style={{
          flex: 1,
          padding: "20px",
          overflow: "auto",
          background: "#0f172a",
          color: "white",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <h1>🚀 MLOps Operator Dashboard</h1>

          <button onClick={() => setShowLogs(!showLogs)}>
            {showLogs ? "Hide Logs" : "Show Logs"}
          </button>
        </div>

        {!metrics ? (
          <p>Loading...</p>
        ) : (
          <>
            {/* ================= Metrics ================= */}
            <div>
              <p><b>Accuracy:</b> {metrics.accuracy.toFixed(3)}</p>
              <p><b>Drift:</b> {metrics.drift.toFixed(3)}</p>
              <p><b>Latency:</b> {metrics.latency.toFixed(1)} ms</p>
            </div>

            {/* ================= Status ================= */}
            <div style={{ marginTop: "10px" }}>
              <p style={{ color: getStatusColor() }}>
                <b>Status:</b> {metrics.status}
              </p>
              <p><b>Risk:</b> {metrics.risk}</p>
              <p><b>Action:</b> {metrics.action}</p>
              <p>{metrics.message}</p>
            </div>

            {/* ================= Explanation ================= */}
            <div style={{ marginTop: "20px" }}>
              <h3>🧠 AI Explanation</h3>
              <p>{metrics.explanation}</p>
            </div>

            {/* ================= Chart ================= */}
            <div style={{ marginTop: "20px" }}>
              <h3>📈 Live Metrics</h3>
              <LiveChart data={history} />
            </div>

            {/* ================= Controls ================= */}
            <div style={{ marginTop: "20px" }}>
              <button onClick={injectDrift}>
                Inject Drift (Income)
              </button>
            </div>
          </>
        )}
      </div>

      {/* ================= SIDEBAR ================= */}
      {showLogs && (
        <div
          style={{
            width: sidebarWidth,
            background: "#111",
            color: "white",
            padding: "10px",
            overflowY: "auto",
            position: "relative",
            borderLeft: "1px solid rgb(51, 51, 51)",
          }}
        >
          {/* Resize handle */}
          <div
            onMouseDown={() => setIsResizing(true)}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: "5px",
              height: "100%",
              cursor: "ew-resize",
              background: "#444",
            }}
          />

          <h3>🧾 Logs</h3>

          <ul style={{ listStyle: "none", padding: 0 }}>
            {metrics?.logs?.map((log, i) => (
              <li key={i} style={{ marginBottom: "6px" }}>
                <span style={{ color: "#888" }}>[{log.time}]</span>{" "}
                {log.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default App