import { features } from "./featureStore"

// Normal random generator (Gaussian)
const normalRandom = (mean: number, std: number) => {
  const u = 1 - Math.random()
  const v = Math.random()
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
  return mean + z * std
}

let trainingMeans = features.map((f) => f.mean)
let trainingStds = features.map((f) => f.std)

export const generateMetrics = () => {
  const values = features.map((f) => {
    if (!f.drifted) {
      return normalRandom(f.mean, f.std)
    } else {
      // simulate drift
      return normalRandom(f.mean * 1.5, f.std * 2)
    }
  })

  // calculate drift score
  const driftScores = values.map((val, i) => {
    return Math.abs(val - trainingMeans[i]!) / trainingStds[i]!
  })

  const drift =
    driftScores.reduce((a, b) => a + b, 0) / driftScores.length

  // simulate accuracy drop
  let accuracy = Math.max(0.5, 1 - drift * 0.1)

  // latency random
  let latency = 100 + drift * 200

  return {
    accuracy,
    drift,
    latency,
  }
}