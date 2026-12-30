import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { normalizePath } from 'vite'

const aqui = import.meta.dirname
const js = (nome) => resolve(aqui, 'original/js', nome)
const ponte = (nome) => JSON.stringify(normalizePath(resolve(aqui, 'pontes', nome)))

const NOME = 'virtual:tela-da-kora'

// Na mesma ordem do index.html da KORA. Lá, cada um é um <script> e todos dividem os mesmos nomes; aqui, viram um só.
const PARTES = [
  'globo-malha.js',
  'globo.js',
  'painel.js',
  'vendor/marked.umd.js',
  'vendor/purify.min.js',
  'formatacao.js',
  'opcoes.js',
  'bom-dia.js',
  'app.js',
]

// Estes nomes, em toda a tela, passam a ser os da demo: nenhum pedido chega à rede.
const PONTES = `
import { WebSocket, fetch } from ${ponte('servidor.js')}
import { refazerConversa } from ${ponte('conversa.js')}
import {
  AgenteNaTela, ANDAMENTO_DO_AGENTE, Avisos, Entrada, FOTOS_DO_GLOBO, OfertaDeResumo, PEDIDO_DE_RESUMO, VolumeDaVoz,
  anexarFoto, esperaDaResposta, fotoEmBase64, fotoEmPreparo, fotoEscolhida, ligarPesquisa, montarFontes, montarLigacao,
  mostrarAndamento, mostrarFotoNaBolha, oferecerPesquisa, perguntarAcesso, pesquisaLigada, removerFoto,
} from ${ponte('partes-de-fora.js')}
`

// O que muda nos arquivos copiados: [o que era, o que fica]. Se um deles mudar e a troca não couber mais, o build para.
const TROCAS = {
  'painel.js': [
    // A agenda inventada recomeça à meia-noite, mesmo com a página aberta
    [
      'if (this.atualizadoEm) this._mostrarAgenda();',
      'if (new Date(this.atualizadoEm ?? agora).toDateString() !== agora.toDateString()) this.atualizar();\n            else if (this.atualizadoEm) this._mostrarAgenda();',
    ],
  ],
  'globo.js': [['`globo/${estado}.webp`', 'FOTOS_DO_GLOBO[estado]']],
  'formatacao.js': [
    // Nenhuma resposta pronta tem diagrama, e o desenhista deles viria de outro site
    ['"https://cdn.jsdelivr.net/npm/mermaid@11.12.0/dist/mermaid.min.js"', '""'],
    ['if (ehDiagrama) {', 'if (false) {'],
  ],
  'bom-dia.js': [
    // Sem voz, não há o que ouvir
    ['this.botaoOuvir = this._botao("Ouvir", botoes, () => this.ouvir());', ''],
    ['this.botaoOuvir.title = "Liga a voz e lê o resumo";', ''],
    // A agenda inventada está na hora de quem visita, e não na de Brasília
    ['new Date(`${dia}T00:00:00-03:00`)', 'new Date(`${dia}T00:00:00`)'],
    [', timeZone: "America/Sao_Paulo"', ''],
  ],
  'app.js': [
    // Nada para instalar nem para funcionar sem internet
    ['if ("serviceWorker" in navigator) {', 'if (false) {'],
    // Só o globo veio para cá
    ['montarCentro(figuraEscolhida())', 'montarCentro("globo")'],
    ['new OrbeVisualizer(canvasOrbe, { figura })', 'null'],
    // Sem voz e sem microfone. Os botões existem para o código, mas não entram na página.
    ['document.getElementById("botao-voz")', 'document.createElement("button")'],
    ['document.getElementById("botao-microfone")', 'document.createElement("button")'],
    ['window.SpeechRecognition || window.webkitSpeechRecognition', 'null'],
    ['texto || "Conectada"', 'texto || "Demonstração"'],
    ['"Escreva aqui embaixo para conversar"', '"Escolha uma pergunta aqui embaixo"'],
    // Ao recarregar, a conversa volta (ver pontes/conversa.js)
    [
      'restaurarPendente();\natualizarEntrada();',
      'refazerConversa({ chat, chavePendente: CHAVE_PENDENTE, mostrarMensagem: adicionarMensagem, mostrarResposta: adicionarResposta, restaurarPendente });\natualizarEntrada();',
    ],
  ],
}

function ler(parte) {
  let codigo = readFileSync(js(parte), 'utf8').replaceAll('\r\n', '\n')
  for (const [era, fica] of TROCAS[parte] ?? []) {
    if (codigo.split(era).length !== 2) throw new Error(`demo da KORA: em ${parte}, esperava uma vez só: ${era}`)
    codigo = codigo.replace(era, () => fica)
  }
  // As duas bibliotecas se oferecem como módulo do Node se acharem um. Aqui não há, e elas viram nomes da página, como na KORA.
  if (parte.startsWith('vendor/')) return `(function (module, exports, define) {${codigo}\n}).call(globalThis)`
  return (
    codigo
      // Só servem para os testes da KORA
      .replace(/^if \(typeof module !== "undefined"\) module\.exports = .*$/m, '')
      // O portfólio e as outras demos guardam coisas no mesmo lugar
      .replaceAll('"kora_', '"demo-kora:')
  )
}

/** Junta os arquivos da tela da KORA, copiados sem mudança, em um módulo só, com o servidor de mentira no lugar do real. */
export function kora() {
  return {
    name: 'demo-kora',
    resolveId: (pedido) => (pedido === NOME ? `\0${NOME}` : null),
    load(id) {
      if (id !== `\0${NOME}`) return null
      PARTES.forEach((parte) => this.addWatchFile(js(parte)))
      return [PONTES, ...PARTES.map(ler)].join('\n;\n')
    },
  }
}
