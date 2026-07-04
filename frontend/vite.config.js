import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  theme: {
    extend: {
      colors: {
        primaryBg: '#000000',
        sidebarBg: '#071A12',
        neonGreen: '#22C55E',
        limeAccent: '#84CC16',
        cardBg: '#111827',
        borderColor: '#1F2937',
      },
    },
  },
  plugins: [
    tailwindcss(),
  ],
})