/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#080c14',
        darkSurface: '#101622',
        darkCard: '#121a2a',
        neonBlue: '#3b82f6',
        neonPurple: '#8b5cf6',
        neonCyan: '#06b6d4',
        text: {
          muted: '#64748b',
          secondary: '#94a3b8',
          primary: '#f8fafc',
        }
      },
      boxShadow: {
        neonBlue: '0 0 15px rgba(59, 130, 246, 0.4)',
        neonPurple: '0 0 15px rgba(139, 92, 246, 0.4)',
        neonCyan: '0 0 15px rgba(6, 182, 212, 0.4)',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Outfit', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out forwards',
        'slide-in-right': 'slide-in-right 0.35s ease-out forwards',
      },
    },
  },
  plugins: [],
}
