// A KORA de verdade abre com a conversa vazia. Aqui, recarregar a página mostra de novo o que já foi dito, para uma ação
// feita nunca ficar sem a resposta dela. Quem guarda é o roteiro.js; a tela copiada chama isto ao abrir (ver ligacoes.js).
import { PREFIXO, ler } from './estado.js'

// O pedido na última resposta que esta aba mostrou. Cada aba tem o seu, e ele continua o mesmo se a página recarregar.
const CHAVE_NA_TELA = `${PREFIXO}pedido-na-tela`
let naTela = null
try {
  naTela = sessionStorage.getItem(CHAVE_NA_TELA)
} catch {
  // Sem armazenamento, vale até a página fechar
}

export const pedidoNaTela = () => naTela

export function mostrou(resposta) {
  naTela = resposta?.confirmacao?.id ?? null
  try {
    if (naTela) sessionStorage.setItem(CHAVE_NA_TELA, naTela)
    else sessionStorage.removeItem(CHAVE_NA_TELA)
  } catch {
    // Já está na memória
  }
}

/** A mensagem que ficou sem resposta na tela, se a resposta dela já está na conversa, não vai de novo. */
function esquecerRespondida(chave, conversa) {
  try {
    const pendente = JSON.parse(localStorage.getItem(chave))
    if (conversa.some(({ id }) => id === pendente?.id)) localStorage.removeItem(chave)
  } catch {
    // Ilegível ou bloqueado: a tela copiada já cuida disso
  }
}

/** Refaz a conversa e, depois dela, a mensagem que estava no meio do caminho. */
export function refazerConversa({ chat, chavePendente, mostrarMensagem, mostrarResposta, restaurarPendente }) {
  // Como em uma conversa seguida: só os botões da última resposta ainda valem
  const desligarBotoes = () =>
    chat.querySelectorAll('.pedido button, .opcoes button').forEach((botao) => (botao.disabled = true))
  const { conversa } = ler()
  esquecerRespondida(chavePendente, conversa)
  for (const { mensagem, resposta } of conversa) {
    desligarBotoes()
    mostrarMensagem(mensagem, 'usuario')
    mostrarResposta(resposta)
  }
  const antes = chat.querySelectorAll('.mensagem').length
  restaurarPendente()
  // Um "sim" no meio do caminho foi dito ao pedido que estava na tela antes, e não ao último da conversa
  if (chat.querySelectorAll('.mensagem').length > antes) desligarBotoes()
  else mostrou(conversa.at(-1)?.resposta)
}
