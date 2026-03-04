import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'volt' | 'destructive' | 'bare'
    size?: 'default' | 'sm' | 'lg' | 'icon'
    asChild?: boolean
}

// Pill-shaped, modern streetwear buttons
const STYLES: Record<string, string> = {
    // Primary: white bg → black text — clean inversion
    default:
        'bg-[var(--color-snow)] text-[var(--color-coal)] hover:bg-[var(--color-volt)] hover:shadow-[0_0_20px_rgba(163,230,53,0.25)]',
    // Volt: accent fill
    volt:
        'bg-[var(--color-volt)] text-[var(--color-coal)] hover:bg-[#b6f040] hover:shadow-[0_0_20px_rgba(163,230,53,0.3)]',
    // Secondary: dark fill
    secondary:
        'bg-[var(--color-secondary)] text-[var(--color-foreground)] border border-[var(--color-border)] hover:border-[rgba(163,230,53,0.3)] hover:bg-[#191917]',
    // Outline: transparent with border
    outline:
        'bg-transparent border border-[var(--color-snow)]/25 text-[var(--color-foreground)] hover:border-[var(--color-snow)]/60 hover:bg-[var(--color-snow)]/5',
    // Ghost: no border
    ghost:
        'bg-transparent text-[var(--color-muted-foreground)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-foreground)]',
    // Destructive
    destructive:
        'bg-[var(--color-destructive)] text-white hover:opacity-90',
    // Bare: just text
    bare:
        'bg-transparent border-none text-[var(--color-foreground)] hover:text-[var(--color-volt)] p-0 rounded-none',
}

const SIZES: Record<string, string> = {
    default: 'h-9 px-5 text-[0.75rem]',
    sm: 'h-7 px-3.5 text-[0.7rem]',
    lg: 'h-11 px-7 text-[0.8rem]',
    icon: 'h-9 w-9',
}

function Button({
    className,
    variant = 'default',
    size = 'default',
    asChild = false,
    ...props
}: ButtonProps) {
    const Comp = asChild ? 'span' : 'button'
    return (
        <Comp
            className={cn(
                // Base: pill shape, Inter font, medium weight, no uppercase
                'inline-flex items-center justify-center gap-2 rounded-full font-medium',
                'transition-all duration-200 cursor-pointer select-none',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-volt)]/50',
                'disabled:opacity-40 disabled:pointer-events-none',
                STYLES[variant],
                SIZES[size],
                className
            )}
            {...props}
        />
    )
}

export { Button }
