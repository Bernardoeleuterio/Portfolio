import type {
  Categoria,
  Conta,
  Familia,
  Lancamento,
  Membro,
  Meta,
  MovimentoDaMeta,
  Orcamento,
  Recorrencia,
  Regra,
  Repositorio,
} from "@/lib/dados/repositorio";
import { TODO_O_PERIODO } from "@/lib/exportar";
import { resumir } from "@/lib/resumo";

// A exportação completa, em um clique: tudo o que a família tem no app, num
// arquivo JSON só — para guardar, levar para outro lugar ou conferir. Montada
// no próprio navegador, nos dois modos, como o CSV.

export const FORMATO_DA_EXPORTACAO = "gerenciador-de-despesas/exportacao-completa";
export const VERSAO_DA_EXPORTACAO = 1;

/** Tudo o que é da família. (Os membros vão só com o apelido e o papel: e-mail não sai do banco.) */
export interface DadosDaFamilia {
  familia: Familia;
  membros: Membro[];
  categorias: Categoria[];
  contas: Conta[];
  lancamentos: Lancamento[];
  recorrencias: Recorrencia[];
  orcamentos: Orcamento[];
  metas: Meta[];
  movimentosDasMetas: MovimentoDaMeta[];
  regras: Regra[];
}

/** Busca tudo da família, pelo repositório do modo atual. */
export async function buscarTudo(repo: Repositorio): Promise<DadosDaFamilia> {
  const [familia, membros, categorias, contas, lancamentos, recorrencias, orcamentos, metas, movimentosDasMetas, regras] =
    await Promise.all([
      repo.familia(),
      repo.membros(),
      repo.categorias(),
      repo.contas(),
      repo.lancamentosEntre(TODO_O_PERIODO.de, TODO_O_PERIODO.ate),
      repo.recorrencias(),
      repo.orcamentos(),
      repo.metas(),
      repo.movimentosDasMetas(),
      repo.regras(),
    ]);
  return { familia, membros, categorias, contas, lancamentos, recorrencias, orcamentos, metas, movimentosDasMetas, regras };
}

/**
 * O arquivo: o formato e a versão (para quem for ler depois), quando foi
 * exportado, os totais de tudo — do resumo.ts, os mesmos da tela, para
 * conferir — e os dados.
 */
export function exportacaoCompleta(dados: DadosDaFamilia, agora: Date): string {
  const resumo = resumir(dados.lancamentos);
  return JSON.stringify(
    {
      formato: FORMATO_DA_EXPORTACAO,
      versao: VERSAO_DA_EXPORTACAO,
      exportadoEm: agora.toISOString(),
      totais: {
        lancamentos: dados.lancamentos.length,
        gastoCentavos: resumo.despesasCentavos,
        receitaCentavos: resumo.receitasCentavos,
        previstoAPagarCentavos: resumo.despesasPrevistasCentavos,
        previstoAReceberCentavos: resumo.receitasPrevistasCentavos,
      },
      ...dados,
    },
    null,
    2,
  );
}

/** "despesas-completo-2026-12-21.json". */
export function nomeDaExportacao(hoje: string): string {
  return `despesas-completo-${hoje}.json`;
}
