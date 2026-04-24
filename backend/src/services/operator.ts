import { addLog } from "./logStore"
import { resetDrift } from "./featureStore"

type OperatorResult = {
  action: string
  message: string
}

export const operatorDecision = (
  risk: string,
  drift: number
): OperatorResult => {

  // 🔴 Critical condition
  if (risk === "high" && drift > 0.5) {
    addLog("🚨 Drift detected")
    addLog("⚠️ High risk identified")
    addLog("🔄 Retraining triggered")

    // simulate system fixing itself
    resetDrift()

    return {
      action: "retrain",
      message: "High drift detected → retraining started",
    }
  }

  // 🟢 Healthy condition
  if (risk === "low") {
    addLog("✅ System stable")

    return {
      action: "none",
      message: "System stable",
    }
  }

  // 🟡 Intermediate
  addLog("🟡 Monitoring system")

  return {
    action: "monitor",
    message: "Monitoring system",
  }
}