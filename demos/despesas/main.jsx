import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { config } from 'zod'
import App from './App.jsx'
import './estilo.css'

// Sem isto, o zod testa se pode criar código na hora, e a CSP das demos recusa com um erro no console.
config({ jitless: true })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
