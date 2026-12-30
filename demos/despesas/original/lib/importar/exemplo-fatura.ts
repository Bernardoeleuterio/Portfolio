import type { Lancamento } from "@/lib/dados/repositorio";
import { somarDias } from "@/lib/lancamento-rapido/datas";

/**
 * Monta uma fatura CSV de exemplo (formato `date,title,amount`, como a do
 * Nubank) na demo: inclui um gasto já existente na família (com descrição
 * bancária parecida, para demonstrar a detecção de duplicado) e 3 compras novas.
 * O gasto existente nunca é uma dessas 3: senão, depois de importada uma vez, a
 * fatura traria duas linhas iguais, e a segunda passaria por compra nova.
 */
export function faturaDeExemploCsv(hoje: string, existentes: readonly Lancamento[]): string {
  const novas = [
    { data: hoje, descricao: "UBER *TRIP", valor: "24.90" },
    { data: somarDias(hoje, -1), descricao: "DROGASIL FARMACIA 142", valor: "45.50" },
    { data: somarDias(hoje, -2), descricao: "NETFLIX.COM", valor: "55.90" },
  ];
  const gastoExistente = existentes.find(
    (l) => l.tipo === "despesa" && l.status === "pago" && !novas.some((n) => n.descricao === l.descricao),
  );
  const linhas: string[] = ["date,title,amount"];

  if (gastoExistente) {
    const reais = (gastoExistente.valorCentavos / 100).toFixed(2);
    // Simula como o banco imprime o mesmo estabelecimento com sufixo e 1 dia de diferença
    linhas.push(`${gastoExistente.data},${gastoExistente.descricao.toUpperCase()} *BR,${reais}`);
  }

  linhas.push(...novas.map((n) => `${n.data},${n.descricao},${n.valor}`));

  return linhas.join("\n") + "\n";
}
