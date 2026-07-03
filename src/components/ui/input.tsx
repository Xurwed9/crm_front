import { forwardRef, type InputHTMLAttributes } from "react"
import { cn } from "@/utils/cn"

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, id, ...props }, ref) => {
    return (
      <div className="space-y-2">
        {label && (
          <label htmlFor={id} className="text-sm font-medium leading-none text-[#94a3b8] peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
            {label}
          </label>
        )}
        <input
          type={type}
          id={id}
          className={cn(
            "flex h-10 w-full rounded-xl border border-white/[0.08] bg-[#111827] px-3 py-2 text-sm text-white ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#94a3b8]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5b5cf6]/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200",
            error && "border-[#ff4d6d] focus-visible:ring-[#ff4d6d]/50",
            className
          )}
          ref={ref}
          {...props}
        />
        {error && <p className="text-sm text-[#ff4d6d]">{error}</p>}
      </div>
    )
  }
)
Input.displayName = "Input"

export { Input }
