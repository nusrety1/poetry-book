import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import poemsEditor from './vite-plugin-poems.js'

export default defineConfig({
  plugins: [react(), tailwindcss(), poemsEditor()],
})
