// A volta ao portfólio e o "Restaurar". Vêm antes da tela da KORA, para existirem mesmo se ela não conseguir abrir.
import { createRoot } from 'react-dom/client'
import { BarraDaDemo } from '../_comum/BarraDaDemo.jsx'
import { esquecer } from './pontes/estado.js'

createRoot(document.getElementById('barra')).render(
  <BarraDaDemo aviso="Demonstração: respostas prontas e dados inventados, nada sai do seu navegador" />,
)

document.getElementById('restaurar').addEventListener('click', () => {
  esquecer()
  location.reload()
})
