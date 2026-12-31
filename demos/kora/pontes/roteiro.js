// As respostas prontas. Os pedidos de confirmação têm a forma e quase todo o texto dos da KORA de verdade
// (confirmacao.py, explicacoes.py e tools.py). A regra daqui: tudo o que cria, marca ou apaga espera um "sim";
// só "desfaz isso" é feito na hora.
import { anotar, deUmaVez, dia, evento, ler } from './estado.js'

const PERGUNTAS = {
  compromissos: 'Quais são meus compromissos de hoje?',
  marcar: 'Marque um horário de estudo amanhã às 16h.',
  nota: 'Crie uma nota com a lista do mercado: café, arroz e frutas.',
  apagar: 'Apague a academia de hoje.',
  lembrete: 'Quando eu falar da viagem, me lembre de levar o carregador.',
  livres: 'Que horários livres eu tenho amanhã?',
}
// Só aparecem como continuação de uma resposta
const VIAGEM = 'Estou arrumando a mala da viagem.'
const DESFAZER = 'Desfaz isso.'

const NOTA_DO_MERCADO = 'Casa/Lista do mercado.md'
const NOTA_DOS_LEMBRETES = 'Memória/Lembretes.md'

// As mesmas listas de confirmacao.py. Só a frase inteira conta: "sim, mas muda o horário" não é um "sim"
const CONFIRMACOES = [
  'sim', 'sim sim', 'pode', 'pode sim', 'sim pode', 'pode fazer', 'sim pode fazer', 'pode fazer sim',
  'pode fazer isso', 'pode ser', 'confirmo', 'sim confirmo', 'confirma', 'sim confirma', 'confirmar', 'confirmado',
  'pode confirmar', 'sim pode confirmar', 'claro', 'claro que sim', 'sim claro', 'com certeza', 'sim por favor',
  'quero', 'sim quero', 'faz', 'sim faz', 'faca', 'faz isso', 'sim faz isso',
]
const RECUSAS = [
  'nao', 'nao nao', 'nao pode', 'nao faz', 'nao faca', 'nao faz isso', 'nao quero', 'nao precisa', 'nao obrigado',
  'nao obrigada', 'melhor nao', 'claro que nao', 'cancela', 'nao cancela', 'cancelar', 'pode cancelar', 'deixa',
  'deixa pra la', 'esquece', 'negativo',
]
// Nenhuma confirma nem cancela: ela explica e continua esperando
const DUVIDAS = [
  'o que e isso', 'que isso', 'que e isso', 'o que que e isso', 'o que e', 'o que e isso ai', 'o que isso faz',
  'o que isso significa', 'o que quer dizer isso', 'o que isso quer dizer', 'o que vai acontecer', 'o que acontece',
  'o que pode dar errado', 'qual o risco', 'qual e o risco', 'tem risco', 'e perigoso', 'da para desfazer',
  'da pra desfazer', 'como assim', 'explica', 'me explica', 'explica isso', 'me explica isso', 'explica melhor',
  'me explica melhor', 'explica isso melhor', 'explica de novo', 'me explica de novo', 'explique', 'explique melhor',
  'pode explicar', 'pode me explicar', 'pode explicar melhor', 'nao entendi', 'nao entendi nada', 'nao entendi isso',
  'nao entendi direito', 'eu nao entendi', 'repete', 'repete por favor',
]
// Sem as que terminam em " por favor": o fim da expressão já as aceita, e ler de dois jeitos a faz travar
const UMA_DUVIDA = DUVIDAS.filter((duvida) => !duvida.endsWith(' por favor')).sort((a, b) => b.length - a.length).join('|')
const SO_DUVIDAS = new RegExp(`^(?:(?:mas|espera|calma) )*(?:${UMA_DUVIDA})(?: (?:${UMA_DUVIDA}|por favor))*$`)

const VALIDADE_DO_PEDIDO_MS = 5 * 60 * 1000
const MAXIMO_NA_CONVERSA = 60

const semONomeDela = (palavras) => palavras.filter((palavra) => palavra && palavra !== 'kora' && palavra !== 'cora').join(' ')

/**
 * Como a KORA lê a resposta a um pedido (_normalizar, em confirmacao.py): saem os acentos, a pontuação simples e o nome
 * dela. O resto ("?", emoji, outro alfabeto) fica, e aí a frase não confirma.
 */
const normalizar = (texto) =>
  semONomeDela(
    texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u034e\u0350-\u036f]/g, '')
      .replace(/[.,;:!…]/g, ' ')
      .split(/\s+/),
  )

/** Só para reconhecer uma dúvida, o "?" não conta: "sim?" continua sem confirmar. */
const temDuvida = (frase) => SO_DUVIDAS.test(frase.replaceAll('?', ' ').split(' ').filter(Boolean).join(' '))

/** Para achar a pergunta pronta, e nunca para decidir um pedido: só letras e números. */
const simplificar = (texto) => semONomeDela(normalizar(texto).split(/[^a-z0-9]+/))

const hora = (texto) => {
  const [horas, minutos] = texto.split('T')[1].split(':')
  return `${Number(horas)}h${minutos === '00' ? '' : minutos}`
}
const dataEHora = (texto) => {
  const [data, horario] = texto.split('T')
  return `${data.split('-').reverse().join('/')} às ${horario.slice(0, 5)}`
}
const eventosDe = (estado, quando) =>
  estado.agenda.filter(({ inicio }) => inicio.startsWith(quando)).sort((a, b) => a.inicio.localeCompare(b.inicio))
const mesmoEvento = (a) => (b) => a.titulo === b.titulo && a.inicio === b.inicio

// O link leva o nome da nota, que o painel usa para acender o cômodo. Sem "obsidian://", não vira um link na tela.
const acao = (icone, texto, nota) => ({
  icone,
  texto,
  link: nota && `demo:?file=${encodeURIComponent(nota.replace(/\.md$/, ''))}`,
})
const opcoes = (...itens) => ({ itens, de_terceiros: false })

/** Muda o estado. `desfeito` é o que ela conta se a pessoa pedir para voltar atrás. */
function mudar(fazer, desfeito) {
  const estado = ler()
  const { agenda, pastas, notas, lembretes } = estado
  estado.desfazer = { antes: structuredClone({ agenda, pastas, notas, lembretes }), desfeito }
  fazer(estado)
}

function compromissos() {
  const eventos = eventosDe(ler(), dia())
  const acoes = [acao('📅', 'Consultou a agenda')]
  if (!eventos.length) return { texto: 'Você não tem nenhum compromisso hoje.', acoes }
  const agora = new Date()
  const linhas = eventos.map(({ titulo, inicio, fim }) => {
    const passou = new Date(fim) <= agora ? ' (já passou)' : ''
    return `- **${hora(inicio)}** ${titulo}, até ${hora(fim)}${passou}`
  })
  const proximo = eventos.find(({ inicio }) => new Date(inicio) > agora)
  const total = eventos.length === 1 ? 'é 1 compromisso' : `são ${eventos.length} compromissos`
  const fecho = proximo ? `\n\nO próximo é **${proximo.titulo}**, às ${hora(proximo.inicio)}.` : ''
  return { texto: `Hoje ${total}:\n\n${linhas.join('\n')}${fecho}`, acoes }
}

const temNota = () => ler().notas.some(({ caminho }) => caminho === NOTA_DO_MERCADO)
const DESFAZ = 'Para voltar atrás, diga “desfaz isso”.'

/**
 * O que ela sabe fazer. `resumo` completa "preciso da sua confirmação para…", `explica` diz o que muda, e `fazer`
 * só é chamado por `executar`: devolve o que ela mostra depois do "sim", ou null se não havia mais o que fazer.
 */
const ACOES = {
  marcar: {
    titulo: 'Criar evento na agenda',
    resumo: ({ titulo, inicio }) => `criar o evento “${titulo}” em ${dataEHora(inicio)}`,
    detalhes: ({ titulo, inicio, fim }) => ({ Evento: titulo, Início: dataEHora(inicio), Fim: dataEHora(fim) }),
    explica: ['entra só na agenda desta demonstração, e dá para desfazer', `Ninguém é convidado nem avisado. ${DESFAZ}`],
    fazer(estudo) {
      if (ler().agenda.some(mesmoEvento(estudo))) return null
      mudar((estado) => estado.agenda.push(estudo), `o evento “${estudo.titulo}” saiu da agenda`)
      return { acoes: [acao('📅', `Criou o evento ${estudo.titulo}`)], opcoes: opcoes(PERGUNTAS.livres, DESFAZER) }
    },
  },
  nota: {
    titulo: 'Criar nota',
    resumo: () => 'criar a nota “Lista do mercado”',
    detalhes: () => ({ Nota: NOTA_DO_MERCADO, Texto: 'Café, arroz e frutas' }),
    explica: ['cria uma nota nova na pasta Casa, e dá para desfazer', `Nenhuma outra nota muda. ${DESFAZ}`],
    fazer() {
      if (temNota()) return null
      mudar((estado) => anotar(estado, NOTA_DO_MERCADO, true), 'a nota “Lista do mercado” saiu da pasta Casa')
      return { acoes: [acao('✏️', 'Salvou Casa/Lista do mercado', NOTA_DO_MERCADO)], opcoes: opcoes(DESFAZER) }
    },
  },
  lembrete: {
    titulo: 'Criar lembrete por assunto',
    resumo: () => 'criar um lembrete sobre “viagem”: “levar o carregador”',
    detalhes: () => ({ 'Quando falar de': 'viagem', Lembrar: 'levar o carregador' }),
    explica: [
      'eu aviso quando você falar desse assunto, e dá para desfazer',
      `Fica guardado nas notas da demonstração e não envia nada a ninguém. ${DESFAZ}`,
    ],
    fazer() {
      if (ler().lembretes.length) return null
      mudar((estado) => {
        estado.lembretes = [{ avisado: false }]
        anotar(estado, NOTA_DOS_LEMBRETES, false)
      }, 'o lembrete sobre viagem não existe mais')
      return {
        depois: 'Quer testar? Fale do assunto:',
        acoes: [acao('🔔', 'Criou um lembrete sobre viagem', NOTA_DOS_LEMBRETES)],
        opcoes: opcoes(VIAGEM),
      }
    },
  },
  apagar: {
    titulo: 'Apagar evento da agenda',
    resumo: ({ titulo, inicio }) => `apagar o evento “${titulo}” de ${dataEHora(inicio)}`,
    detalhes: ({ titulo, inicio }) => ({ Evento: titulo, Início: dataEHora(inicio) }),
    explica: ['o evento sai da agenda desta demonstração, e dá para desfazer', `Nenhum outro evento muda. ${DESFAZ}`],
    seria: true,
    fazer(alvo) {
      if (!ler().agenda.some(mesmoEvento(alvo))) return null
      mudar((estado) => {
        estado.agenda = estado.agenda.filter((outro) => !mesmoEvento(alvo)(outro))
      }, `o evento “${alvo.titulo}” voltou para a agenda`)
      return { acoes: [acao('🗑️', 'Removeu um evento da agenda')], opcoes: opcoes(DESFAZER) }
    },
  },
}

const maiuscula = (frase) => `${frase[0].toUpperCase()}${frase.slice(1)}`

/** Guarda o pedido e pergunta. Nada muda aqui: quem faz é `executar`. */
function pedir(nome, dados, explicar = false) {
  const pedido = { id: crypto.randomUUID?.() ?? String(Math.random()), nome, dados, venceEm: Date.now() + VALIDADE_DO_PEDIDO_MS }
  ler().pedido = pedido
  return mostrar(pedido, explicar ? null : 'Ainda não fiz nada: preciso')
}

const DE_OUTRA_ABA = 'Não fiz nada: o pedido em aberto agora é outro, feito em outra aba. Preciso'

/** O pedido na tela. Sem `abertura`, com a explicação inteira. */
function mostrar({ id, nome, dados }, abertura) {
  const { titulo, resumo, detalhes, explica, seria } = ACOES[nome]
  const [frase, resto] = explica
  const inteira = `${maiuscula(frase)}. ${resto}`
  return {
    texto: !abertura
      ? `Ainda não fiz nada. Vou explicar melhor.\n\nO pedido é ${resumo(dados)}.\n\n${inteira}\n\nNa dúvida, diga “não”. Posso fazer?`
      : `${abertura} da sua confirmação para ${resumo(dados)}. ${seria ? `Atenção: ${frase}` : maiuscula(frase)}. Posso fazer?`,
    confirmacao: {
      id,
      acoes: [
        {
          titulo,
          detalhes: Object.entries({ ...detalhes(dados), 'O que acontece': inteira }).map(([rotulo, valor]) => ({ rotulo, valor })),
        },
      ],
    },
  }
}

function marcarEstudo() {
  const estudo = evento('Estudo', dia(1), '16:00', '17:00')
  if (!ler().agenda.some(mesmoEvento(estudo))) return pedir('marcar', estudo)
  return {
    texto: 'O **Estudo** já está marcado para amanhã, das 16h às 17h. Não marquei outro.',
    acoes: [acao('📅', 'Consultou a agenda')],
  }
}

function criarNota() {
  if (!temNota()) return pedir('nota', null)
  return {
    texto: 'A nota **Lista do mercado** já existe na pasta Casa, com esses mesmos itens. Não mudei nada.',
    acoes: [acao('📖', 'Leu Casa/Lista do mercado', NOTA_DO_MERCADO)],
  }
}

function criarLembrete() {
  const [lembrete] = ler().lembretes
  if (!lembrete) return pedir('lembrete', null)
  return {
    texto: lembrete.avisado ? 'Esse lembrete já existe, e já avisei hoje.' : 'Esse lembrete já existe e continua ativo.',
    acoes: [acao('🔔', 'Consultou os lembretes', NOTA_DOS_LEMBRETES)],
    opcoes: lembrete.avisado ? undefined : opcoes(VIAGEM),
  }
}

function apagar() {
  const alvo = eventosDe(ler(), dia()).find(({ titulo }) => titulo === 'Academia')
  if (alvo) return pedir('apagar', alvo)
  return {
    texto: 'Não encontrei a Academia na agenda de hoje: ela já foi apagada. Para começar de novo, use **Restaurar**, no alto da página.',
    acoes: [acao('📅', 'Consultou a agenda')],
  }
}

const SEM_EFEITO = { texto: 'Esse pedido já foi respondido ou não vale mais. Se ainda quiser, é só pedir de novo.' }
const VENCEU = { texto: 'Esse pedido venceu, e não fiz nada. Se ainda quiser, é só pedir de novo.' }

const naoFoiUmSim = ({ nome }) => ({
  texto:
    'Não fiz nada: não li isso como um “sim” nem como um “não”, e encerrei o pedido. Só vale a resposta sozinha, como “sim” ou “pode fazer”. Se ainda quiser, é só pedir de novo.',
  opcoes: opcoes(PERGUNTAS[nome]),
})

/** O único lugar que cria, marca ou apaga: só chega aqui o "sim" ao pedido que está na tela. */
function executar({ nome, dados }) {
  const { resumo, fazer } = ACOES[nome]
  const feito = fazer(dados)
  if (!feito) return SEM_EFEITO
  const { depois, ...resto } = feito
  return { texto: `Pronto, acabei de ${resumo(dados)}.${depois ? `\n\n${depois}` : ''}`, ...resto }
}

/** Resolve o pedido em aberto, ou devolve null se a mensagem não é sobre ele. `naTela` é o id do que esta aba mostrou. */
function decidir({ mensagem, confirmacao, opcao }, naTela) {
  const estado = ler()
  const { pedido, conversa } = estado
  const aberto = pedido?.venceEm > Date.now() ? pedido : null
  // O texto de um botão de resposta nunca vale como "sim"
  const frase = opcao ? '' : normalizar(mensagem)
  const aceita = confirmacao ? confirmacao.aceita === true : CONFIRMACOES.includes(frase)
  const recusa = confirmacao ? !aceita : RECUSAS.includes(frase)
  const duvida = !confirmacao && temDuvida(frase)
  const sobrePedido = aceita || recusa || duvida
  const visto = confirmacao ? confirmacao.id : naTela
  // Com duas abas, o pedido em aberto pode ser outro: a resposta só vale para o que a pessoa viu, e o outro continua
  if (aberto && sobrePedido && visto !== aberto.id) return confirmacao ? SEM_EFEITO : mostrar(aberto, DE_OUTRA_ABA)
  // Daqui em diante, qualquer mensagem encerra o pedido
  estado.pedido = null
  if (!sobrePedido) {
    const outraPergunta = opcao || RESPOSTAS.has(simplificar(mensagem))
    return aberto && visto === aberto.id && !outraPergunta ? naoFoiUmSim(aberto) : null
  }
  if (!aberto) {
    const jaMostrou = (id) => conversa.some(({ resposta }) => resposta.confirmacao?.id === id)
    // Passou do prazo, ou o dia virou e a demo recomeçou
    if (visto && (pedido?.id === visto || !jaMostrou(visto))) return VENCEU
    // Um "sim" repetido também cai aqui
    if (visto || (aceita && conversa.some(({ resposta }) => resposta.confirmacao))) return SEM_EFEITO
    return recusa ? { texto: 'Tudo bem. Não há nenhum pedido esperando resposta.' } : null
  }
  if (duvida) return pedir(aberto.nome, aberto.dados, true)
  if (recusa) return { texto: `Tudo bem, não vou ${ACOES[aberto.nome].resumo(aberto.dados)}.` }
  return executar(aberto)
}

function desfazer() {
  const estado = ler()
  if (!estado.desfazer) return { texto: 'Não tenho nenhuma mudança para desfazer.' }
  const { antes, desfeito } = estado.desfazer
  Object.assign(estado, antes, { desfazer: null })
  return { texto: `Pronto, desfiz: ${desfeito}.`, acoes: [acao('↩️', 'Desfez a última mudança')] }
}

function falarDaViagem() {
  const [lembrete] = ler().lembretes
  if (!lembrete) {
    return { texto: 'Boa viagem! Ainda não tenho nenhum lembrete sobre isso.', opcoes: opcoes(PERGUNTAS.lembrete) }
  }
  if (lembrete.avisado) return { texto: 'Boa viagem! Já lembrei você do carregador hoje, então não vou repetir.' }
  return { texto: 'Boa viagem!' }
}

/** O lembrete entra em qualquer resposta, se a mensagem falar do assunto. */
function lembrar(mensagem, resposta) {
  const { lembretes, desfazer: volta } = ler()
  const [lembrete] = lembretes
  if (!lembrete || lembrete.avisado || !/\bviage(m|ns)\b/.test(simplificar(mensagem))) return resposta
  lembrete.avisado = true
  // Desfazer outra coisa depois não faz ela esquecer que já lembrou
  volta?.antes.lembretes.forEach((outro) => (outro.avisado = true))
  return {
    ...resposta,
    texto: `${resposta.texto}\n\nVocê pediu para eu lembrar: **levar o carregador**.`,
    acoes: [...(resposta.acoes ?? []), acao('🔔', 'Lembrou: levar o carregador', NOTA_DOS_LEMBRETES)],
  }
}

/** Os intervalos de uma hora ou mais sem nada marcado amanhã, das 8h às 22h. */
function vagasDeAmanha() {
  const amanha = dia(1)
  const fimDoDia = `${amanha}T22:00:00`
  let livreDesde = `${amanha}T08:00:00`
  const vagas = []
  for (const { inicio, fim } of [...eventosDe(ler(), amanha), { inicio: fimDoDia, fim: fimDoDia }]) {
    if (new Date(inicio) - new Date(livreDesde) >= 60 * 60 * 1000) vagas.push([livreDesde, inicio])
    if (fim > livreDesde) livreDesde = fim
  }
  return vagas
}

function livres() {
  const linhas = vagasDeAmanha().map(([inicio, fim]) => `- das **${hora(inicio)}** às **${hora(fim)}**`)
  const marcado = ler().agenda.some(({ titulo }) => titulo === 'Estudo')
  return {
    texto: `Amanhã, entre 8h e 22h, você tem livre:\n\n${linhas.join('\n')}${marcado ? '' : '\n\nQuer aproveitar algum?'}`,
    acoes: [acao('📅', 'Procurou horários livres na agenda')],
    opcoes: marcado ? undefined : opcoes(PERGUNTAS.marcar),
  }
}

const oi = () => ({
  texto: 'Oi! Eu sou a KORA, uma assistente pessoal: cuido da agenda, das notas e dos lembretes, e pergunto antes de mudar qualquer coisa. Por onde começamos?',
  opcoes: opcoes(PERGUNTAS.compromissos, PERGUNTAS.marcar, PERGUNTAS.nota),
})

const obrigada = () => ({ texto: 'De nada! Se quiser ver mais, as perguntas prontas estão embaixo do campo de texto.' })

const RESPOSTAS = new Map(
  [
    [PERGUNTAS.compromissos, compromissos],
    ['Como está meu dia?', compromissos],
    [PERGUNTAS.marcar, marcarEstudo],
    [PERGUNTAS.nota, criarNota],
    [PERGUNTAS.apagar, apagar],
    [PERGUNTAS.lembrete, criarLembrete],
    [PERGUNTAS.livres, livres],
    [VIAGEM, falarDaViagem],
    [DESFAZER, desfazer],
    ...['Oi', 'Olá', 'Bom dia', 'Boa tarde', 'Boa noite', 'Quem é você?', 'O que você faz?'].map((frase) => [frase, oi]),
    ...['Obrigado', 'Obrigada', 'Valeu'].map((frase) => [frase, obrigada]),
  ].map(([pergunta, resposta]) => [simplificar(pergunta), resposta]),
)

const naoSei = () => ({
  texto:
    'Essa me pegou: o meu cérebro de verdade não veio para cá. Esta é uma demonstração com respostas prontas; na KORA de verdade, quem responde é um modelo de IA, com a agenda e as notas da pessoa.\n\nEstas eu sei de cor:',
  opcoes: opcoes(...Object.values(PERGUNTAS)),
})

function pensar(mensagem, naTela) {
  const decisao = decidir(mensagem, naTela)
  if (decisao) return decisao
  const frase = simplificar(mensagem.mensagem)
  // Desfazer é feito na hora: uma pergunta sobre isso ("desfaz isso?") não pode valer como o pedido
  if (frase === simplificar(DESFAZER) && normalizar(mensagem.mensagem) !== normalizar(DESFAZER)) {
    return { texto: 'Não desfiz nada. Para voltar atrás na última mudança, diga “desfaz isso”.', opcoes: opcoes(DESFAZER) }
  }
  const resposta = (RESPOSTAS.get(frase) ?? naoSei)()
  // Quem pede o lembrete fala do assunto, mas ainda não é hora de lembrar
  return frase === simplificar(PERGUNTAS.lembrete) ? resposta : lembrar(mensagem.mensagem, resposta)
}

/**
 * O que a KORA responde a uma mensagem da tela: { texto, acoes, confirmacao, opcoes }. Uma mensagem que chega de novo,
 * porque a página recarregou no meio, recebe a mesma resposta: nada é feito duas vezes. `naTela` é o id do pedido que a
 * aba mostrou por último, ou null.
 */
export function responder(mensagem, naTela) {
  return deUmaVez((estado) => {
    const repetida = estado.conversa.find(({ id }) => id === mensagem.id)
    if (repetida) return repetida.resposta
    const resposta = pensar(mensagem, naTela)
    estado.conversa = [...estado.conversa, { id: mensagem.id, mensagem: mensagem.mensagem, resposta }].slice(-MAXIMO_NA_CONVERSA)
    return resposta
  })
}

/** Os dados dos painéis em volta da conversa. Sem `cofre`, as notas não viram links para o Obsidian. */
export function painel() {
  const { pastas, notas } = ler()
  return {
    nome: 'Visitante',
    cofre: '',
    agenda: eventosDe(ler(), dia()),
    pastas: Object.entries(pastas).map(([nome, total]) => ({ nome, total })),
    notas: notas.slice(0, 4),
  }
}

export function resumoDoDia() {
  const eventos = eventosDe(ler(), dia())
  const proximo = eventos.find(({ inicio }) => new Date(inicio) > new Date())
  let frase = proximo ? `Seu próximo compromisso é às ${hora(proximo.inicio)}: ${proximo.titulo}.` : ''
  if (!eventos.length) frase = 'Sem nada na agenda, dá para adiantar uma pendência.'
  return {
    dia: dia(),
    // De manhã, a KORA abre o cartão sozinha; aqui ele fica fechado, para o globo e as perguntas aparecerem primeiro
    manha: false,
    titulo: 'Resumo de hoje',
    frase,
    compromissos: eventos,
    pendencias: {
      itens: [
        { texto: 'Ensaiar a apresentação', nota: 'Projetos/Roteiro da apresentação', prazo: 'hoje' },
        { texto: 'Devolver os livros da biblioteca', nota: 'Estudos/Resumo de redes', prazo: '' },
        { texto: 'Comprar terra para os vasos', nota: 'Ideias/Jardim na varanda', prazo: '' },
      ],
      total: 3,
    },
    clima: null,
    faltou: [],
  }
}
