import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'secondary' | 'volt' | 'outline' | 'destructive'
}

const STYLES: Record<string, string> = {
    default:
        'bg-[var(--color-snow)]/10 text-[var(--color-snow)] border border-[var(--color-snow)]/15',
    secondary:
        'bg-[var(--color-secondary)] text-[var(--color-muted-foreground)] border border-[var(--color-border)]',
    volt:
        'bg-[var(--color-volt)]/10 text-[var(--color-volt)] border border-[var(--color-volt)]/25',
    outline:
        'bg-transparent text-[var(--color-muted-foreground)] border border-[var(--color-border)]',
    destructive:
        'bg-[var(--color-destructive)]/10 text-[var(--color-destructive)] border border-[var(--color-destructive)]/20',
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
    return (
        <div
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5',
                'font-mono text-[0.6rem] font-medium uppercase tracking-widest',
                'transition-colors',
                STYLES[variant],
                className
            )}
            {...props}
        />
    )
}

export { Badge }
