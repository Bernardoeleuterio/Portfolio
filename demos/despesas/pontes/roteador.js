import { useMemo, useSyncExternalStore } from 'react'

/**
 * O pedaço do next/navigation que o Gerenciador usa. As telas falam de "/relatorios"; no navegador, o endereço é
 * /demos/despesas/relatorios.
 */
const BASE = '/demos/despesas'

const ouvintes = new Set()

function ouvir(avisar) {
  ouvintes.add(avisar)
  window.addEventListener('popstate', avisar)
  return () => {
    ouvintes.delete(avisar)
    window.removeEventListener('popstate', avisar)
  }
}

function caminhoAtual() {
  return window.location.pathname.slice(BASE.length).replace(/\/+$/, '') || '/'
}

let mudouDeTela = false

function ir(destino, comoFica) {
  const antes = caminhoAtual()
  window.history[comoFica](null, '', enderecoReal(destino))
  mudouDeTela = caminhoAtual() !== antes
  ouvintes.forEach((avisar) => avisar())
}

const roteador = {
  push: (destino) => ir(destino, 'pushState'),
  replace: (destino) => ir(destino, 'replaceState'),
}

export function enderecoReal(destino) {
  return BASE + destino
}

/** Tela nova começa do alto, ou do trecho pedido (#previsao). No voltar do navegador, quem rola é ele. */
export function rolarSeMudouDeTela() {
  if (!mudouDeTela) return
  mudouDeTela = false
  const alvo = window.location.hash.slice(1)
  window.scrollTo(0, 0)
  if (!alvo) return
  const rolar = () => {
    const elemento = document.getElementById(alvo)
    elemento?.scrollIntoView()
    return elemento !== null
  }
  if (rolar()) return
  // O trecho só aparece depois de a tela ler os dados
  const observador = new MutationObserver(() => rolar() && observador.disconnect())
  observador.observe(document.body, { childList: true, subtree: true })
  return () => observador.disconnect()
}

export function useRouter() {
  return roteador
}

export function usePathname() {
  return useSyncExternalStore(ouvir, caminhoAtual)
}

export function useSearchParams() {
  const busca = useSyncExternalStore(ouvir, () => window.location.search)
  return useMemo(() => new URLSearchParams(busca), [busca])
}
