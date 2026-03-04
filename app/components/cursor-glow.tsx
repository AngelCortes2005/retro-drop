'use client'

import { useEffect, useRef } from 'react'

export default function CursorGlow() {
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const move = (e: MouseEvent) => {
            if (!ref.current) return
            ref.current.style.left = `${e.clientX}px`
            ref.current.style.top = `${e.clientY}px`
        }
        window.addEventListener('mousemove', move, { passive: true })
        return () => window.removeEventListener('mousemove', move)
    }, [])

    return (
        <div
            ref={ref}
            aria-hidden
            className="fixed pointer-events-none z-[9998]"
            style={{
                width: 480,
                height: 480,
                transform: 'translate(-50%, -50%)',
                background: 'radial-gradient(circle, rgba(163,230,53,0.045) 0%, transparent 68%)',
                transition: 'left 80ms linear, top 80ms linear',
            }}
        />
    )
}
