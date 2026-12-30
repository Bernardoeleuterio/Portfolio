// A KORA de verdade abre com a conversa vazia. Aqui, recarregar a página mostra de novo o que já foi dito, para uma ação
// feita nunca ficar sem a resposta dela. Quem guarda é o roteiro.js; a tela copiada chama isto ao abrir (ver ligacoes.js).
import { ler } from './estado.js'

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
  if (chat.querySelectorAll('.mensagem').length > antes) desligarBotoes()
}
