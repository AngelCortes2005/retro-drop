'use client'

export default function HeroBg() {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none" aria-hidden>

            {/* Orb 1 — dominant, top right */}
            <div style={{
                position: 'absolute',
                width: '65vw', height: '65vw',
                top: '-20%', right: '-15%',
                borderRadius: '50%',
                background: 'radial-gradient(circle at center, rgba(163,230,53,0.08) 0%, rgba(163,230,53,0.03) 40%, transparent 70%)',
                filter: 'blur(72px)',
                animation: 'orb-a 20s ease-in-out infinite',
            }} />

            {/* Orb 2 — accent, bottom left */}
            <div style={{
                position: 'absolute',
                width: '45vw', height: '45vw',
                bottom: '-15%', left: '-8%',
                borderRadius: '50%',
                background: 'radial-gradient(circle at center, rgba(163,230,53,0.055) 0%, transparent 65%)',
                filter: 'blur(90px)',
                animation: 'orb-b 28s ease-in-out infinite',
            }} />

            {/* Orb 3 — tiny, roaming center */}
            <div style={{
                position: 'absolute',
                width: '20vw', height: '20vw',
                top: '35%', left: '45%',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(163,230,53,0.05) 0%, transparent 70%)',
                filter: 'blur(50px)',
                animation: 'orb-c 35s ease-in-out infinite',
            }} />

            {/* Subtle vertical scanline — moves slowly */}
            <div style={{
                position: 'absolute',
                top: 0, left: '25%',
                width: '1px', height: '100%',
                background: 'linear-gradient(to bottom, transparent 0%, rgba(163,230,53,0.08) 40%, rgba(163,230,53,0.04) 60%, transparent 100%)',
                animation: 'none',
                opacity: 0.6,
            }} />
        </div>
    )
}
