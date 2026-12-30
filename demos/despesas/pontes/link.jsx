import { enderecoReal, useRouter } from './roteador.js'

/** O pedaço do next/link que o Gerenciador usa: troca de tela sem recarregar a página. */
export default function Link({ href, onClick, ...resto }) {
  const roteador = useRouter()

  function aoClicar(evento) {
    onClick?.(evento)
    // Com Ctrl, Shift ou o botão do meio, o navegador abre em outra aba
    if (evento.defaultPrevented || evento.button !== 0) return
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return
    evento.preventDefault()
    roteador.push(href)
  }

  return <a {...resto} href={enderecoReal(href)} onClick={aoClicar} />
}
