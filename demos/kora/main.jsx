import { createRoot } from 'react-dom/client'
import { BarraDaDemo } from '../_comum/BarraDaDemo.jsx'
import { esquecer } from './pontes/estado.js'
import './demo.css'
import 'virtual:tela-da-kora'

createRoot(document.getElementById('barra')).render(
  <BarraDaDemo aviso="Demonstração: respostas prontas e dados inventados, nada sai do seu navegador" />,
)

document.getElementById('restaurar').addEventListener('click', () => {
  esquecer()
  location.reload()
})
