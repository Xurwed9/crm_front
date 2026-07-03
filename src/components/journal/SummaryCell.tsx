interface SummaryData {
  att: number
  bonus: number
  exam: number
  score: number
}

interface SummaryCellProps {
  data: SummaryData
  examMaxScore: number
  onBonusChange: (v: number) => void
  onExamChange: (v: number) => void
}

export function SummaryCell({
  data,
  examMaxScore,
  onBonusChange,
  onExamChange,
}: SummaryCellProps) {
  const sum = data.score + data.bonus + data.exam

  return (
    <>
      <td className="px-3 py-2.5 text-center border-l border-slate-700/50">
        <span className="text-xs font-semibold text-slate-200">{data.att}</span>
      </td>

      <td className="px-2 py-2.5 text-center">
        <input
          type="number"
          min={0}
          max={10}
          value={data.bonus || ""}
          onChange={(e) => {
            const v = e.target.value === "" ? 0 : Math.min(10, Math.max(0, Number(e.target.value)))
            onBonusChange(v)
          }}
          className="h-7 w-12 rounded text-[11px] font-bold text-center bg-slate-700/50 border border-slate-600/50 text-yellow-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/40 transition-all duration-200 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
      </td>

      <td className="px-2 py-2.5 text-center">
        <input
          type="number"
          min={0}
          max={examMaxScore}
          value={data.exam || ""}
          onChange={(e) => {
            const v = e.target.value === "" ? 0 : Math.min(examMaxScore, Math.max(0, Number(e.target.value)))
            onExamChange(v)
          }}
          className="h-7 w-12 rounded text-[11px] font-bold text-center bg-slate-700/50 border border-slate-600/50 text-purple-400 focus:outline-none focus:ring-1 focus:ring-cyan-500/40 transition-all duration-200 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
      </td>

      <td className="px-3 py-2.5 text-center">
        <span className="text-xs font-semibold text-slate-200">{data.score}</span>
      </td>

      <td className="px-3 py-2.5 text-center">
        <span className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-rose-500/15 text-xs font-extrabold text-rose-400">
          {sum}
        </span>
      </td>
    </>
  )
}
