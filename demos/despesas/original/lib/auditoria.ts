import type { Categoria, Conta, EntradaDaAuditoria, Membro, TabelaAuditada } from "@/lib/dados/repositorio";
import { formatarReais } from "@/lib/formato";

// A auditoria: quem criou, alterou ou apagou o quê. No banco, quem registra é
// um gatilho (a linha inteira, antes e depois); na demo, a diferença entre o
// estado de antes e o de depois de cada gravação. Aqui ficam as funções puras
// que os dois usam, e as que a tela usa para contar o que aconteceu.

/** Uma mudança, ainda sem quem e quando. */
export type Mudanca = Pick<EntradaDaAuditoria, "tabela" | "registroId" | "acao" | "antes" | "depois">;

type Linha = { id: string } & Record<string, unknown>;

/** O que muda sozinho e não diz nada a quem lê (como o `gerada_ate` no banco). */
const CAMPOS_DE_CONTROLE = new Set(["sequencia", "geradaAte", "gerada_ate", "criadoEm", "criado_em"]);

function semControle(linha: Linha): Record<string, unknown> {
  return Object.fromEntries(Object.entries(linha).filter(([campo]) => !CAMPOS_DE_CONTROLE.has(campo)));
}

/**
 * As mudanças entre duas versões das listas da família, uma por linha que
 * nasceu, mudou ou sumiu — na ordem das tabelas, e dentro delas na ordem das
 * linhas. Alterar só o que é controle (a sequência, o mês já gerado) não conta.
 */
export function diferencas(
  antes: Partial<Record<TabelaAuditada, readonly Linha[]>>,
  depois: Partial<Record<TabelaAuditada, readonly Linha[]>>,
): Mudanca[] {
  const mudancas: Mudanca[] = [];
  const tabelas = new Set([...Object.keys(antes), ...Object.keys(depois)]) as Set<TabelaAuditada>;
  for (const tabela of tabelas) {
    const velhas = new Map((antes[tabela] ?? []).map((linha) => [linha.id, linha]));
    const novas = new Map((depois[tabela] ?? []).map((linha) => [linha.id, linha]));
    for (const [id, nova] of novas) {
      const velha = velhas.get(id);
      if (!velha) {
        mudancas.push({ tabela, registroId: id, acao: "criou", antes: null, depois: structuredClone(nova) });
      } else if (JSON.stringify(semControle(velha)) !== JSON.stringify(semControle(nova))) {
        mudancas.push({
          tabela,
          registroId: id,
          acao: "alterou",
          antes: structuredClone(velha),
          depois: structuredClone(nova),
        });
      }
    }
    for (const [id, velha] of velhas) {
      if (!novas.has(id)) {
        mudancas.push({ tabela, registroId: id, acao: "apagou", antes: structuredClone(velha), depois: null });
      }
    }
  }
  return mudancas;
}

/** "valor_centavos" → "valorCentavos": as linhas do banco com os nomes da tela. */
export function camelizar(linha: Record<string, unknown> | null): Record<string, unknown> | null {
  if (!linha) return null;
  return Object.fromEntries(
    Object.entries(linha).map(([campo, valor]) => [campo.replace(/_([a-z])/g, (_, letra: string) => letra.toUpperCase()), valor]),
  );
}

// ----------------------------------------------------------------------------
// Como a tela conta o que aconteceu
// ----------------------------------------------------------------------------

const NOME_DA_TABELA: Record<TabelaAuditada, string> = {
  lancamentos: "o lançamento",
  recorrencias: "a conta fixa",
  contas: "a conta",
  categorias: "a categoria",
  regras: "a regra",
  orcamentos: "o limite",
  metas: "a meta",
  movimentos_das_metas: "um movimento da meta",
  membros: "o membro",
  convites: "o convite",
  telegram_vinculos: "o Telegram",
};

const VERBO = { criou: "criou", alterou: "alterou", apagou: "apagou" } as const;

/** O que a tela precisa para dar nome às coisas. */
export interface Nomes {
  categorias: readonly Pick<Categoria, "id" | "nome">[];
  contas: readonly Pick<Conta, "id" | "nome">[];
  membros: readonly Pick<Membro, "id" | "apelido">[];
}

/** Os campos que a tela mostra, com o nome e o jeito de escrever o valor. */
const CAMPOS: { campo: string; nome: string; escrever: (valor: unknown, nomes: Nomes) => string }[] = [
  { campo: "valorCentavos", nome: "valor", escrever: (v) => (typeof v === "number" ? formatarReais(v) : "—") },
  { campo: "limiteCentavos", nome: "limite", escrever: (v) => (typeof v === "number" ? formatarReais(v) : "sem limite") },
  { campo: "alvoCentavos", nome: "quanto juntar", escrever: (v) => (typeof v === "number" ? formatarReais(v) : "—") },
  { campo: "porMesCentavos", nome: "por mês", escrever: (v) => (typeof v === "number" ? formatarReais(v) : "—") },
  { campo: "descricao", nome: "descrição", escrever: (v) => String(v ?? "—") },
  { campo: "nome", nome: "nome", escrever: (v) => String(v ?? "—") },
  { campo: "apelido", nome: "apelido", escrever: (v) => String(v ?? "—") },
  { campo: "data", nome: "dia", escrever: (v) => (typeof v === "string" ? v.split("-").reverse().join("/") : "—") },
  { campo: "dia", nome: "dia do vencimento", escrever: (v) => String(v ?? "—") },
  {
    campo: "categoriaId",
    nome: "categoria",
    escrever: (v, n) => n.categorias.find((c) => c.id === v)?.nome ?? "outra categoria",
  },
  { campo: "contaId", nome: "conta", escrever: (v, n) => (v ? (n.contas.find((c) => c.id === v)?.nome ?? "outra conta") : "sem conta") },
  {
    campo: "pagoPor",
    nome: "quem pagou",
    escrever: (v, n) => (v ? (n.membros.find((m) => m.id === v)?.apelido ?? "alguém que saiu") : "ninguém em especial"),
  },
  { campo: "status", nome: "situação", escrever: (v) => (v === "previsto" ? "previsto" : "pago") },
  { campo: "tipo", nome: "tipo", escrever: (v) => (v === "receita" ? "receita" : v === "despesa" ? "gasto" : String(v)) },
  { campo: "tags", nome: "tags", escrever: (v) => (Array.isArray(v) && v.length > 0 ? v.map((t) => `#${t}`).join(" ") : "nenhuma") },
  { campo: "papel", nome: "papel", escrever: (v) => String(v ?? "—") },
];

/** Como chamar a linha: a descrição, o nome, o termo, o apelido… */
function rotulo(linha: Record<string, unknown> | null, nomes: Nomes): string | null {
  if (!linha) return null;
  for (const campo of ["descricao", "nome", "termo", "apelido", "email"]) {
    if (typeof linha[campo] === "string" && linha[campo] !== "") return linha[campo] as string;
  }
  if (typeof linha.categoriaId === "string") return nomes.categorias.find((c) => c.id === linha.categoriaId)?.nome ?? null;
  return null;
}

export interface EntradaDescrita {
  /** "Ana alterou o lançamento “mercado”". */
  titulo: string;
  /** No "alterou", o que mudou: "valor: R$ 50,00 → R$ 45,90". */
  mudancas: string[];
}

/** A entrada da auditoria como a tela conta. */
export function descreverEntrada(entrada: EntradaDaAuditoria, nomes: Nomes): EntradaDescrita {
  const quem = entrada.apelido ?? "O sistema";
  const nome = rotulo(entrada.depois ?? entrada.antes, nomes);
  const titulo = `${quem} ${VERBO[entrada.acao]} ${NOME_DA_TABELA[entrada.tabela]}${nome ? ` “${nome}”` : ""}`;

  const mudancas: string[] = [];
  if (entrada.acao === "alterou" && entrada.antes && entrada.depois) {
    for (const { campo, nome: nomeDoCampo, escrever } of CAMPOS) {
      const antes = entrada.antes[campo];
      const depois = entrada.depois[campo];
      if (JSON.stringify(antes) !== JSON.stringify(depois)) {
        mudancas.push(`${nomeDoCampo}: ${escrever(antes, nomes)} → ${escrever(depois, nomes)}`);
      }
    }
  }
  return { titulo, mudancas };
}
