// O servidor da KORA, de mentira e dentro da página. Na tela copiada, WebSocket e fetch são estes (ver ligacoes.js):
// nada do que se escreve aqui vai para a rede.
import { mostrou, pedidoNaTela } from './conversa.js'
import { painel, responder, resumoDoDia } from './roteiro.js'

const ESPERA_AO_ABRIR_MS = 150
// O bastante para ver o globo pensando
const ESPERA_DA_RESPOSTA_MS = 1100

const ENDERECOS = {
  '/painel': painel,
  '/resumo-do-dia': resumoDoDia,
  '/health': () => ({ status: 'ok' }),
}

export async function fetch(endereco) {
  if (!Object.hasOwn(ENDERECOS, endereco)) throw new TypeError(`A demonstração não acessa ${endereco}`)
  return Response.json(ENDERECOS[endereco]())
}

export class WebSocket extends EventTarget {
  static CONNECTING = 0
  static OPEN = 1
  static CLOSED = 3

  readyState = WebSocket.CONNECTING
  bufferedAmount = 0

  constructor() {
    super()
    setTimeout(() => {
      if (this.readyState === WebSocket.CLOSED) return
      this.readyState = WebSocket.OPEN
      // Sempre o mesmo servidor: a mensagem que estava no meio quando a página recarregou vai de novo, sozinha
      this.#dizer({ tipo: 'ola', servidor: 'demonstracao', pesquisa: false, agentes: false, oferta_apos: 0 })
    }, ESPERA_AO_ABRIR_MS)
  }

  send(texto) {
    const mensagem = JSON.parse(texto)
    if (mensagem.tipo === 'ping') {
      this.#dizer({ tipo: 'pong' })
      return
    }
    if (mensagem.tipo) return
    setTimeout(() => {
      // Trocou de conexão no meio: a tela manda a mesma mensagem pela nova, e só ela pode valer
      if (this.readyState !== WebSocket.OPEN) return
      const resposta = responder(mensagem, pedidoNaTela())
      mostrou(resposta)
      this.#dizer({ tipo: 'resposta', id: mensagem.id, ...resposta })
    }, ESPERA_DA_RESPOSTA_MS)
  }

  close() {
    this.readyState = WebSocket.CLOSED
  }

  #dizer(dados) {
    this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(dados) }))
  }
}
