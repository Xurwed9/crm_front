import { useState } from "react"
import { MessageSquare, Send } from "lucide-react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface CommentCellProps {
  hasComment: boolean
  onSave: (text: string) => void
}

export function CommentCell({ hasComment, onSave }: CommentCellProps) {
  const [text, setText] = useState("")
  const [open, setOpen] = useState(false)

  const handleSave = () => {
    onSave(text.trim())
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={`transition-all hover:scale-110 active:scale-95 ${
            hasComment
              ? "text-cyan-400"
              : "text-slate-600 hover:text-slate-400"
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent side="left" className="w-64 p-4 bg-[#0f172a] border-slate-700/50">
        <div className="space-y-3">
          <p className="text-xs font-medium text-slate-400">Comment</p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add notes about this student..."
            rows={3}
            className="w-full rounded-xl bg-slate-800/50 border border-slate-700/50 text-sm text-slate-200 placeholder-slate-500 p-3 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 resize-none"
          />
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-cyan-600 rounded-lg hover:bg-cyan-500 transition-colors"
            >
              <Send className="h-3 w-3" />
              Save
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
