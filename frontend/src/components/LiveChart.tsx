import { LineChart, Line, XAxis, YAxis, Tooltip } from "recharts"

export default function LiveChart({ data }: any) {
  return (
    <LineChart width={500} height={300} data={data}>
      <XAxis dataKey="time" />
      <YAxis />
      <Tooltip />
      <Line type="monotone" dataKey="accuracy" />
      <Line type="monotone" dataKey="drift" />
    </LineChart>
  )
}