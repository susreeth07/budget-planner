/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: {
          DEFAULT: '#00F5D4',
          dim: '#00bfaa',
          glow: 'rgba(0,245,212,0.15)',
        },
        gold: {
          DEFAULT: '#FFD166',
          dim: '#e0b050',
          glow: 'rgba(255,209,102,0.15)',
        },
        vault: {
          bg: '#050812',
          surface: 'rgba(5,12,30,0.75)',
          border: 'rgba(0,245,212,0.18)',
          dark: 'rgba(3,7,20,0.9)',
        },
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        sora: ['Sora', 'sans-serif'],
        jetbrains: ['"JetBrains Mono"', 'monospace'],
      },
      backdropBlur: {
        xs: '2px',
        glass: '16px',
        heavy: '28px',
      },
      keyframes: {
        'panel-in': {
          '0%': { opacity: '0', transform: 'scale(0.88) translateY(12px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'panel-out': {
          '0%': { opacity: '1', transform: 'scale(1) translateY(0)' },
          '100%': { opacity: '0', transform: 'scale(0.88) translateY(12px)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 16px rgba(0,245,212,0.2), inset 0 0 16px rgba(0,245,212,0.04)' },
          '50%': { boxShadow: '0 0 32px rgba(0,245,212,0.4), inset 0 0 24px rgba(0,245,212,0.08)' },
        },
        'badge-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.65' },
        },
        'slide-in-left': {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-top': {
          '0%': { opacity: '0', transform: 'translateY(-16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-bottom': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
      },
      animation: {
        'panel-in': 'panel-in 0.28s cubic-bezier(0.34,1.56,0.64,1) forwards',
        'panel-out': 'panel-out 0.2s ease-in forwards',
        'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
        'badge-pulse': 'badge-pulse 2.5s ease-in-out infinite',
        'slide-left': 'slide-in-left 0.4s ease-out forwards',
        'slide-top': 'slide-in-top 0.35s ease-out forwards',
        'slide-bottom': 'slide-in-bottom 0.35s ease-out forwards',
        'spin-slow': 'spin-slow 8s linear infinite',
        'float': 'float 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
