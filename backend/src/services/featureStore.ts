import type { Feature } from "../types/Feature.ts"

export let features: Feature[] = [
  { name: "age", mean: 30, std: 5, drifted: false },
  { name: "income", mean: 50000, std: 10000, drifted: false },
  { name: "click_rate", mean: 0.3, std: 0.1, drifted: false },
]

// Inject drift into selected features
export const injectDrift = (names: string[]) => {
  features = features.map((f) =>
    names.includes(f.name) ? { ...f, drifted: true } : f
  )
}

export const resetDrift = () => {
  features = features.map((f) => ({
    ...f,
    drifted: false,
  }))
}