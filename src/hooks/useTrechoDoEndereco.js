import { useEffect } from "react";

// Quem chega em /#projetos (como na volta de uma demo) vai para lá: quando o navegador procura o trecho, ele ainda não
// foi desenhado. Ao recarregar ou voltar, quem cuida da rolagem é o navegador.
export default function useTrechoDoEndereco() {
  useEffect(() => {
    if (performance.getEntriesByType("navigation")[0]?.type !== "navigate") return;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, []);
}
