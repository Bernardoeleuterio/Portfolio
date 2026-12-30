import { useEffect, useRef } from 'react'
import './barra.css'

/**
 * A barra no alto de toda demo: a volta ao portfólio e o aviso de que os dados são inventados. Fica presa no alto, e a
 * altura dela vai para --altura-da-barra, para o que a demo também prender no alto parar logo abaixo.
 */
export function BarraDaDemo({ aviso = 'Demonstração: dados inventados, nada sai do seu navegador' }) {
  const barra = useRef(null)

  useEffect(() => {
    const raiz = document.documentElement
    const observador = new ResizeObserver(() => {
      raiz.style.setProperty('--altura-da-barra', `${barra.current?.offsetHeight ?? 0}px`)
    })
    observador.observe(barra.current)
    return () => {
      observador.disconnect()
      raiz.style.removeProperty('--altura-da-barra')
    }
  }, [])

  return (
    <aside ref={barra} className="barra-da-demo" aria-label="Demonstração">
      {/* Link comum, sem o roteador da demo: o portfólio é outra página */}
      <a href="/#projetos">← Voltar ao portfólio</a>
      <span>{aviso}</span>
    </aside>
  )
}
