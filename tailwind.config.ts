import type { Config } from 'tailwindcss'

// Tailwind v4 — most config lives in globals.css @theme block
// This file only needed for content paths and plugins
const config: Config = {
    content: [
        './app/**/*.{ts,tsx}',
        './components/**/*.{ts,tsx}',
        './lib/**/*.{ts,tsx}',
    ],
}

export default config
