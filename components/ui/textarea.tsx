import * as React from "react"
import { cn } from "@/lib/utils"

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
    ({ className, style, ...props }, ref) => (
        <textarea
            className={cn(
                "flex min-h-[80px] w-full rounded-lg px-3 py-2 text-sm resize-none",
                "focus-visible:outline-none focus-visible:ring-2",
                "disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-200",
                className
            )}
            style={{
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-muted)',
                color: 'var(--color-foreground)',
                ...style,
            }}
            ref={ref}
            {...props}
        />
    )
)
Textarea.displayName = "Textarea"

export { Textarea }
