'use client'

export default function SizeFilter({ currentSize }: { currentSize?: string }) {
    function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
        const url = new URL(window.location.href)
        if (e.target.value) url.searchParams.set('size', e.target.value)
        else url.searchParams.delete('size')
        window.location.href = url.toString()
    }

    return (
        <select
            name="size"
            defaultValue={currentSize ?? ''}
            onChange={handleChange}
            className="h-7 rounded-full border border-[var(--color-border)] bg-[var(--color-secondary)] px-3 text-[0.65rem] font-medium text-[var(--color-foreground)] focus:border-[var(--color-volt)]/50 focus:outline-none appearance-none cursor-pointer hover:border-[var(--color-snow)]/20 transition-colors"
        >
            <option value="">Talla — Todos</option>
            {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(s => (
                <option key={s} value={s}>{s}</option>
            ))}
        </select>
    )
}
