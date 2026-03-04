import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function formatCRC(amount: number): string {
    return new Intl.NumberFormat('es-CR', {
        style: 'currency',
        currency: 'CRC',
        minimumFractionDigits: 0,
    }).format(amount)
}

export function formatDate(date: string | Date): string {
    return new Intl.DateTimeFormat('es-CR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'America/Costa_Rica',
    }).format(new Date(date))
}

export function formatRelative(date: string | Date): string {
    const now = new Date()
    const target = new Date(date)
    const diffMs = target.getTime() - now.getTime()
    const diffHours = Math.round(diffMs / (1000 * 60 * 60))
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

    if (diffMs < 0) return 'Expirado'
    if (diffHours < 1) return 'Menos de 1 hora'
    if (diffHours < 24) return `${diffHours}h restantes`
    if (diffDays === 1) return '1 día restante'
    return `${diffDays} días restantes`
}
