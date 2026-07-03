import { CheckSquare, Square } from "lucide-react"

interface AttendanceCellProps {
  value: string
  onChange: (value: string) => void
}

export function AttendanceCell({ value, onChange }: AttendanceCellProps) {
  const isPresent = value === "present"

  return (
    <button
      onClick={() => onChange(isPresent ? "absent" : "present")}
      className={`transition-all hover:scale-110 active:scale-95 ${
        isPresent ? "text-cyan-400" : "text-slate-700"
      }`}
    >
      {isPresent ? (
        <CheckSquare className="h-4 w-4" />
      ) : (
        <Square className="h-4 w-4" />
      )}
    </button>
  )
}
