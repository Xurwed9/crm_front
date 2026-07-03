import { useMemo } from "react"
import { motion } from "framer-motion"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { TrendingUp } from "lucide-react"

const STUDENT_COLORS = [
  "#22c7ff", "#ff6b6b", "#51cf66", "#ffd43b",
  "#cc5de8", "#ff922b", "#20c997", "#f06595",
]

export interface ChartDataPoint {
  week: string
  [key: string]: number | string | null
}

interface PerformanceChartProps {
  data: ChartDataPoint[]
  studentNames: string[]
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0f172a]/95 backdrop-blur-sm border border-slate-700/50 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-sm font-medium text-slate-200 mb-2">{label}</p>
      {payload.map((entry: any) => (
        <div key={entry.name} className="flex items-center gap-2 text-xs py-0.5">
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-slate-400">{entry.name}:</span>
          <span className="font-semibold text-slate-200">
            {entry.value !== null && entry.value !== undefined ? `${entry.value}%` : "-"}
          </span>
        </div>
      ))}
    </div>
  )
}

export function PerformanceChart({ data, studentNames }: PerformanceChartProps) {
  const hasData = data.length > 0 && studentNames.length > 0

  const chartContent = useMemo(() => {
    if (!hasData) return null

    return (
      <ResponsiveContainer width="100%" height={330}>
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="week"
            tick={{ fill: "#64748b", fontSize: 12 }}
            stroke="rgba(255,255,255,0.06)"
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tick={{ fill: "#64748b", fontSize: 12 }}
            stroke="rgba(255,255,255,0.06)"
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: "11px", color: "#94a3b8", paddingTop: "12px" }}
            iconType="circle"
            iconSize={8}
          />
          {studentNames.map((name, i) => (
            <Line
              key={name}
              type="monotone"
              dataKey={name}
              name={name}
              stroke={STUDENT_COLORS[i % STUDENT_COLORS.length]}
              strokeWidth={2}
              dot={{ r: 3, fill: STUDENT_COLORS[i % STUDENT_COLORS.length], strokeWidth: 0 }}
              activeDot={{
                r: 5,
                fill: STUDENT_COLORS[i % STUDENT_COLORS.length],
                stroke: "#0f172a",
                strokeWidth: 2,
              }}
              connectNulls={false}
            />
          ))}
          <Line
            type="monotone"
            dataKey="Class Avg"
            name="Class Avg"
            stroke="#64748b"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ r: 2, fill: "#64748b", strokeWidth: 0 }}
            activeDot={{ r: 4, fill: "#64748b", stroke: "#0f172a", strokeWidth: 2 }}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    )
  }, [data, studentNames, hasData])

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#0f172a] border border-slate-800/50 rounded-2xl p-5 sm:p-6 shadow-sm"
    >
      <div className="flex items-center gap-2.5 mb-5">
        <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
          <TrendingUp className="h-4 w-4 text-cyan-400" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-200">
            Performance Analytics
          </h3>
          <p className="text-[11px] text-slate-500">
            Weekly average score progression
          </p>
        </div>
      </div>
      {hasData ? (
        chartContent
      ) : (
        <div className="flex items-center justify-center h-[330px] text-sm text-slate-500">
          No data available for the chart
        </div>
      )}
    </motion.div>
  )
}
