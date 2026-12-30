import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { comoNaVercel, paginas } from './demos/vite.js'
import { despesas } from './demos/despesas/ligacoes.js'
import { kora } from './demos/kora/ligacoes.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), comoNaVercel(), despesas(), kora()],
  build: { rolldownOptions: { input: paginas() } },
})
