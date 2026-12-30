// O que está guardado no navegador pode ter sido cortado, mexido ou escrito por outra versão da demo. Só vale se tiver
// tudo no formato de estado.js: a tela confia nele, e um pedaço estragado a deixaria parada ao abrir.
const texto = (valor) => typeof valor === 'string'
const objeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor)
const lista = (valor, certo) => Array.isArray(valor) && valor.every(certo)
const talvez = (valor, certo) => valor === undefined || certo(valor)

const horario = (valor) => texto(valor) && /^\d{4}-\d\d-\d\dT\d\d:\d\d:00$/.test(valor) && !Number.isNaN(Date.parse(valor))
const evento = (valor) => objeto(valor) && texto(valor.titulo) && horario(valor.inicio) && horario(valor.fim)
const nota = (valor) => objeto(valor) && texto(valor.caminho) && Number.isInteger(valor.alterada_em)
const lembrete = (valor) => objeto(valor) && typeof valor.avisado === 'boolean'

const acao = (valor) => objeto(valor) && texto(valor.icone) && texto(valor.texto) && talvez(valor.link, texto)
const detalhe = (valor) => objeto(valor) && texto(valor.rotulo) && texto(valor.valor)
const acaoDoPedido = (valor) => objeto(valor) && texto(valor.titulo) && lista(valor.detalhes, detalhe)
const confirmacao = (valor) => objeto(valor) && texto(valor.id) && lista(valor.acoes, acaoDoPedido)
const opcoes = (valor) => objeto(valor) && lista(valor.itens, texto)
const resposta = (valor) =>
  objeto(valor) &&
  texto(valor.texto) &&
  talvez(valor.acoes, (acoes) => lista(acoes, acao)) &&
  talvez(valor.confirmacao, confirmacao) &&
  talvez(valor.opcoes, opcoes)
const troca = (valor) => objeto(valor) && texto(valor.id) && texto(valor.mensagem) && resposta(valor.resposta)

// O que cada pedido leva: o evento, ou nada
const DADOS = { marcar: evento, apagar: evento, nota: (dados) => dados === null, lembrete: (dados) => dados === null }
const pedido = (valor) =>
  objeto(valor) &&
  texto(valor.id) &&
  Number.isFinite(valor.venceEm) &&
  Object.hasOwn(DADOS, valor.nome) &&
  DADOS[valor.nome](valor.dados)

/** A parte que se desfaz. As pastas são sempre as mesmas de `inicial`; só a contagem muda. */
const mudavel = (valor, inicial) =>
  objeto(valor) &&
  lista(valor.agenda, evento) &&
  lista(valor.notas, nota) &&
  lista(valor.lembretes, lembrete) &&
  objeto(valor.pastas) &&
  Object.keys(valor.pastas).sort().join() === Object.keys(inicial.pastas).sort().join() &&
  Object.values(valor.pastas).every((total) => Number.isInteger(total) && total >= 0 && total < 10000)

export const formatoCerto = (valor, inicial) =>
  mudavel(valor, inicial) &&
  texto(valor.dia) &&
  lista(valor.conversa, troca) &&
  (valor.pedido === null || pedido(valor.pedido)) &&
  (valor.desfazer === null ||
    (objeto(valor.desfazer) && texto(valor.desfazer.desfeito) && mudavel(valor.desfazer.antes, inicial)))
