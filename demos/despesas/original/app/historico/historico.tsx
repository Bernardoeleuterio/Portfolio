"use client";

import { useCallback, useEffect, useState } from "react";
import { AvisoSemFamilia } from "@/componentes/aviso-sem-familia";
import { mensagemDoErro, semFamilia } from "@/componentes/erros";
import { botaoDiscreto, cartaoLista } from "@/componentes/estilos";
import { descreverEntrada, type Nomes } from "@/lib/auditoria";
import { obterRepositorio, type EntradaDaAuditoria, type Membro } from "@/lib/dados";
import { tituloDoDia } from "@/lib/formato";
import { hojeEmSaoPaulo } from "@/lib/lancamento-rapido/datas";

interface Dados {
  eu: Membro;
  entradas: EntradaDaAuditoria[];
  nomes: Nomes;
}

type Estado =
  | { tipo: "carregando" }
  | { tipo: "pronto"; dados: Dados }
  | { tipo: "sem-familia" }
  | { tipo: "falhou"; mensagem: string };

async function buscarDados(): Promise<Dados> {
  const repo = await obterRepositorio();
  const [eu, entradas, categorias, contas, membros] = await Promise.all([
    repo.euMesmo(),
    repo.auditoria(),
    repo.categorias(),
    repo.contas(),
    repo.membros(),
  ]);
  return { eu, entradas, nomes: { categorias, contas, membros } };
}

const DIA = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });
const HORA = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

/** As entradas por dia (o de São Paulo), na ordem em que vieram: da mais recente para a mais antiga. */
function porDia(entradas: EntradaDaAuditoria[]): [string, EntradaDaAuditoria[]][] {
  const dias = new Map<string, EntradaDaAuditoria[]>();
  for (const entrada of entradas) {
    const dia = DIA.format(new Date(entrada.em));
    dias.set(dia, [...(dias.get(dia) ?? []), entrada]);
  }
  return [...dias];
}

/** O que mudou na família, quem mudou e quando — só para o admin. */
export function Historico() {
  const [estado, setEstado] = useState<Estado>({ tipo: "carregando" });

  const carregar = useCallback(async () => {
    try {
      setEstado({ tipo: "pronto", dados: await buscarDados() });
    } catch (erro) {
      setEstado(semFamilia(erro) ? { tipo: "sem-familia" } : { tipo: "falhou", mensagem: mensagemDoErro(erro) });
    }
  }, []);

  useEffect(() => {
    let ativo = true;
    buscarDados().then(
      (dados) => ativo && setEstado({ tipo: "pronto", dados }),
      (erro: unknown) =>
        ativo &&
        setEstado(semFamilia(erro) ? { tipo: "sem-familia" } : { tipo: "falhou", mensagem: mensagemDoErro(erro) }),
    );
    return () => {
      ativo = false;
    };
  }, []);

  if (estado.tipo === "carregando") return <p className="text-sm text-zinc-500">Carregando…</p>;
  if (estado.tipo === "sem-familia") return <AvisoSemFamilia />;
  if (estado.tipo === "falhou") {
    return (
      <div className="flex flex-col gap-3 text-sm">
        <p role="alert">{estado.mensagem}</p>
        <button type="button" className={`${botaoDiscreto} w-fit`} onClick={() => void carregar()}>
          Tentar de novo
        </button>
      </div>
    );
  }

  const { eu, entradas, nomes } = estado.dados;
  if (eu.papel !== "admin") {
    return <p className="text-sm text-zinc-600 dark:text-zinc-400">Só o admin da família vê o histórico.</p>;
  }

  const hoje = hojeEmSaoPaulo();
  return (
    <div className="flex flex-col gap-6">
      <p className="-mt-3 text-zinc-600 dark:text-zinc-400">
        Quem criou, alterou ou apagou o quê — lançamentos, contas fixas, cartões, orçamento, metas e membros. Ninguém
        apaga nem muda o que fica aqui.
      </p>
      {entradas.length === 0 ? (
        <p className="text-sm text-zinc-500">Nada mudou ainda.</p>
      ) : (
        porDia(entradas).map(([dia, doDia]) => (
          <section key={dia} aria-label={tituloDoDia(dia, hoje)} className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-zinc-500">{tituloDoDia(dia, hoje)}</h2>
            <ul className={cartaoLista}>
              {doDia.map((entrada) => {
                const { titulo, mudancas } = descreverEntrada(entrada, nomes);
                return (
                  <li key={entrada.id} className="flex flex-col gap-1 px-4 py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="min-w-0">{titulo}</p>
                      <time dateTime={entrada.em} className="shrink-0 text-xs tabular-nums text-zinc-500">
                        {HORA.format(new Date(entrada.em))}
                      </time>
                    </div>
                    {mudancas.length > 0 && (
                      <ul className="text-sm text-zinc-600 dark:text-zinc-400">
                        {mudancas.map((mudanca) => (
                          <li key={mudanca}>{mudanca}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
