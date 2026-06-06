import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1200,
  },
  optimizeDeps: {
    include: ['three', '@react-three/fiber', '@react-three/drei', 'chart.js', 'gsap'],
  },
})
