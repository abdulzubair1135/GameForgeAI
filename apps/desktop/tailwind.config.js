/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/renderer/index.html",
    "./src/renderer/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkSlate: 'hsl(222, 47%, 4%)',
        coal: 'hsl(217, 33%, 12%)',
        neonAmber: 'hsl(35, 100%, 55%)',
        terminalJade: 'hsl(142, 71%, 45%)',
        errorCrimson: 'hsl(0, 84%, 60%)',
        frostedWhite: 'hsl(210, 40%, 98%)',
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 15px rgba(255, 150, 0, 0.15)',
        glowJade: '0 0 15px rgba(34, 197, 94, 0.15)',
      },
      animation: {
        'pulse-slow': 'pulse-slow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        'pulse-slow': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.4', transform: 'scale(0.95)' },
        }
      }
    },
  },
  plugins: [],
}
