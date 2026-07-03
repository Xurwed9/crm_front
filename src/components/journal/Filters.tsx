import { Search, RefreshCw, Download } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface FilterOption {
  value: string
  label: string
}

interface FiltersProps {
  groups: FilterOption[]
  courses: FilterOption[]
  teachers: FilterOption[]
  selectedGroup: string
  selectedCourse: string
  selectedTeacher: string
  searchQuery: string
  onGroupChange: (v: string) => void
  onCourseChange: (v: string) => void
  onTeacherChange: (v: string) => void
  onSearchChange: (v: string) => void
  onRefresh: () => void
  onExport: () => void
}

export function Filters({
  groups,
  courses,
  teachers,
  selectedGroup,
  selectedCourse,
  selectedTeacher,
  searchQuery,
  onGroupChange,
  onCourseChange,
  onTeacherChange,
  onSearchChange,
  onRefresh,
  onExport,
}: FiltersProps) {
  return (
    <div className="bg-[#0f172a] border border-slate-800/50 rounded-2xl p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col lg:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search students..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-slate-800/50 border border-slate-700/50 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-slate-600/50 transition-all duration-200"
          />
        </div>

        {/* Group Select */}
        <div className="w-full lg:w-44">
          <Select value={selectedGroup} onValueChange={onGroupChange}>
            <SelectTrigger className="h-10 bg-slate-800/50 border-slate-700/50 text-slate-200 text-sm">
              <SelectValue placeholder="Group" />
            </SelectTrigger>
            <SelectContent className="bg-[#0f172a] border-slate-700/50 text-slate-200">
              {groups.map((g) => (
                <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Course Select */}
        <div className="w-full lg:w-44">
          <Select value={selectedCourse} onValueChange={onCourseChange}>
            <SelectTrigger className="h-10 bg-slate-800/50 border-slate-700/50 text-slate-200 text-sm">
              <SelectValue placeholder="Course" />
            </SelectTrigger>
            <SelectContent className="bg-[#0f172a] border-slate-700/50 text-slate-200">
              {courses.map((c) => (
                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Teacher Select */}
        <div className="w-full lg:w-44">
          <Select value={selectedTeacher} onValueChange={onTeacherChange}>
            <SelectTrigger className="h-10 bg-slate-800/50 border-slate-700/50 text-slate-200 text-sm">
              <SelectValue placeholder="Teacher" />
            </SelectTrigger>
            <SelectContent className="bg-[#0f172a] border-slate-700/50 text-slate-200">
              {teachers.map((t) => (
                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={onRefresh}
            className="h-10 px-3 rounded-xl bg-slate-800/50 border border-slate-700/50 text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-all duration-200"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={onExport}
            className="h-10 px-4 rounded-xl bg-cyan-600 text-white text-sm font-medium hover:bg-cyan-500 transition-all duration-200 shadow-lg shadow-cyan-500/20 inline-flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>
    </div>
  )
}
