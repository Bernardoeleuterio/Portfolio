// A agenda, as notas e os lembretes inventados, e a conversa. Mudam de verdade durante a visita e ficam só neste navegador.

import { formatoCerto } from './formato.js'

export const PREFIXO = 'demo-kora:'
const CHAVE = `${PREFIXO}estado`

const doisDigitos = (numero) => String(numero).padStart(2, '0')

/** "2026-08-10", no fuso de quem visita. 0 é hoje, 1 é amanhã. */
export function dia(daquiA = 0) {
  const data = new Date()
  data.setDate(data.getDate() + daquiA)
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`
}

export const evento = (titulo, quando, inicio, fim) => ({
  titulo,
  inicio: `${quando}T${inicio}:00`,
  fim: `${quando}T${fim}:00`,
})

const haDias = (dias) => Math.floor(Date.now() / 1000) - dias * 24 * 60 * 60

function comecar() {
  return {
    dia: dia(),
    agenda: [
      evento('Reunião da equipe', dia(), '10:00', '10:30'),
      evento('Dentista', dia(), '15:00', '16:00'),
      evento('Academia', dia(), '19:00', '20:00'),
      evento('Apresentação do projeto', dia(1), '09:00', '10:00'),
      evento('Almoço com a turma', dia(1), '12:00', '13:30'),
    ],
    pastas: { Estudos: 34, Projetos: 27, Ideias: 18, Receitas: 12, Casa: 9, Memória: 4 },
    notas: [
      { caminho: 'Projetos/Roteiro da apresentação.md', alterada_em: haDias(0) },
      { caminho: 'Estudos/Resumo de redes.md', alterada_em: haDias(1) },
      { caminho: 'Receitas/Pão de queijo.md', alterada_em: haDias(3) },
      { caminho: 'Ideias/Jardim na varanda.md', alterada_em: haDias(9) },
    ],
    lembretes: [],
    // O que já foi dito: { id, mensagem, resposta }
    conversa: [],
    // O que espera um "sim", e como voltar atrás da última mudança (ver roteiro.js)
    pedido: null,
    desfazer: null,
  }
}

// O navegador pode bloquear o armazenamento, ou ele pode estar cheio: aí tudo vale só até a página fechar
let naMemoria = null
let esquecido = false
let emUso = null

function carregar() {
  let guardado = naMemoria
  try {
    guardado ??= JSON.parse(localStorage.getItem(CHAVE))
  } catch {
    // Começa de novo
  }
  // A agenda é sempre a de hoje: no dia seguinte, a demo recomeça
  const inicial = comecar()
  return guardado?.dia === inicial.dia && formatoCerto(guardado, inicial) ? guardado : inicial
}

function guardar(estado) {
  // Entre o "Restaurar" e a página recarregar, uma resposta atrasada não traz tudo de volta
  if (esquecido) return
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado))
    naMemoria = null
  } catch {
    naMemoria = estado
  }
}

/** O estado de agora. Só muda dentro de `deUmaVez`. */
export const ler = () => emUso ?? carregar()

/**
 * Guarda de uma vez tudo o que `fazer` mudar: a agenda, o pedido em aberto e a conversa andam sempre juntos. Assim,
 * recarregar a página em qualquer momento nunca deixa uma ação feita sem a resposta dela, nem o contrário.
 */
export function deUmaVez(fazer) {
  emUso = carregar()
  try {
    const resultado = fazer(emUso)
    guardar(emUso)
    return resultado
  } finally {
    emUso = null
  }
}

/** Põe a nota em primeiro nas recentes. Se for nova, a pasta dela ganha mais uma. */
export function anotar(estado, caminho, nova) {
  estado.notas = [{ caminho, alterada_em: haDias(0) }, ...estado.notas.filter((nota) => nota.caminho !== caminho)]
  if (nova) estado.pastas[caminho.split('/')[0]] += 1
}

/** Esquece tudo o que a demo guardou, inclusive a mensagem que ficou no campo. */
export function esquecer() {
  esquecido = true
  naMemoria = null
  for (const area of ['localStorage', 'sessionStorage']) {
    try {
      Object.keys(window[area])
        .filter((chave) => chave.startsWith(PREFIXO))
        .forEach((chave) => window[area].removeItem(chave))
    } catch {
      // Sem armazenamento, não há o que esquecer
    }
  }
}
