import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { }

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type, ...props }, ref) => {
        return (
            <input
                type={type}
                className={cn(
                    'flex h-10 w-full px-4 py-2',
                    'rounded-xl bg-[var(--color-secondary)] border border-[var(--color-border)]',
                    'text-sm text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)]',
                    'transition-all duration-200',
                    'focus:outline-none focus:border-[var(--color-volt)]/50 focus:ring-1 focus:ring-[var(--color-volt)]/20',
                    'disabled:opacity-40 disabled:cursor-not-allowed',
                    className
                )}
                ref={ref}
                {...props}
            />
        )
    }
)
Input.displayName = 'Input'

export { Input }
