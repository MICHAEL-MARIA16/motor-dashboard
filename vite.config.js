import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Pre-bundle the 3D libraries on startup so Vite doesn't re-optimize
    // mid-session (which causes "504 Outdated Optimize Dep").
    include: ['three', '@react-three/fiber', '@react-three/drei'],
  },
})
