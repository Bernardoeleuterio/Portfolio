// O que a tela da KORA espera das partes que não vieram para a demo: voz, microfone, foto, pesquisa na web, avisos,
// agentes e a entrada com senha. Aqui, nenhuma delas faz nada.
import falando from '../original/globo/falando.webp'
import ocioso from '../original/globo/ocioso.webp'
import ouvindo from '../original/globo/ouvindo.webp'
import pensando from '../original/globo/pensando.webp'

const nada = () => {}

// Só para quem não tem WebGL: uma foto do globo no lugar do desenho
export const FOTOS_DO_GLOBO = { ocioso, ouvindo, pensando, falando }

export class VolumeDaVoz {
  nivel = () => null
}

export const montarLigacao = () => ({
  ativa: false,
  escuta: '',
  sincronizar: nada,
  desenhar: nada,
  cederMicrofone: nada,
  retomarMicrofone: nada,
})

export const fotoEscolhida = null
export const fotoEmPreparo = false
export const anexarFoto = nada
export const removerFoto = nada
export const mostrarFotoNaBolha = nada
export const fotoEmBase64 = nada

export const pesquisaLigada = false
export const ligarPesquisa = nada
export const oferecerPesquisa = nada
export const montarFontes = () => null
export const mostrarAndamento = nada
export const esperaDaResposta = () => 'Só um instante'

export class Avisos {
  avisarPronto = nada
}

export const perguntarAcesso = async () => 'liberado'
export class Entrada {
  pedir = nada
  semConferir = nada
  aoConectar = nada
}

export const ANDAMENTO_DO_AGENTE = {}
export class AgenteNaTela {
  tarefa = null
  ligar = nada
  conferir = nada
}

export const PEDIDO_DE_RESUMO = ''
export class OfertaDeResumo {
  aoConectar = nada
  aoVoltar = nada
  receber = nada
  falou = nada
  uso = nada
}
