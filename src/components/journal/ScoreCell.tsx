import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface ScoreCellProps {
  value: number
  onChange: (value: number) => void
}

export function ScoreCell({ value, onChange }: ScoreCellProps) {
  const hasScore = value >= 1

  return (
    <Select
      value={hasScore ? String(value) : "0"}
      onValueChange={(v) => onChange(Number(v))}
    >
      <SelectTrigger
        className={`h-7 w-14 rounded border text-[11px] font-bold text-center px-1 [&>svg]:hidden ${
          hasScore
            ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
            : "bg-slate-700/50 border-slate-600/50 text-slate-500"
        }`}
      >
        <SelectValue>
          {hasScore ? value : "-"}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="bg-[#0f172a] border-slate-700/50 text-slate-200 min-w-[64px]">
        <SelectItem value="0" className="text-slate-500">-</SelectItem>
        {[1, 2, 3, 4, 5].map((v) => (
          <SelectItem key={v} value={String(v)}>
            <span className={v >= 4 ? "text-emerald-400" : v === 3 ? "text-amber-400" : v === 2 ? "text-orange-400" : "text-rose-400"}>
              {v}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
