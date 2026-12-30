import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { comoNaVercel, paginas } from './demos/vite.js'
import { despesas } from './demos/despesas/ligacoes.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), comoNaVercel(), despesas()],
  build: { rolldownOptions: { input: paginas() } },
})
