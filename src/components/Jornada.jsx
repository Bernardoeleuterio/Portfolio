import SectionTitle from "./Section";

const itens = [
  { quando: "2026 — hoje", titulo: "Projetos próprios em produção", texto: "Buscador de Vagas rodando todo dia no GitHub Actions, Gerenciador de Despesas usado pela família e o assistente KORA." },
  { quando: "ago — dez 2026", titulo: "Projeto de extensão · Empresa de instalação elétrica", texto: "Sistema de estoque, ordens de serviço e financeiro: requisitos, banco, telas, implantação e treinamento presencial da equipe (280 h)." },
  { quando: "2024 — 2028", titulo: "Engenharia de Software · Instituto Infnet", texto: "Projetos em Java, C#, React, Python e bancos de dados ao longo do curso." },
  { quando: "Antes", titulo: "Técnico em Informática · Senai/SC", texto: "Base em programação, redes e manutenção que me trouxe para o desenvolvimento." },
];

export default function Jornada() {
  return (
    <section className="section" id="jornada">
      <div className="container container--narrow">
        <SectionTitle num="03">Jornada</SectionTitle>
        <ol className="timeline">
          {itens.map((it) => (
            <li className="timeline__item reveal" key={it.titulo}>
              <span className="timeline__quando mono">{it.quando}</span>
              <h3>{it.titulo}</h3>
              <p>{it.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
