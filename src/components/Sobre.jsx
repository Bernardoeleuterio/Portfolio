import SectionTitle from "./Section";
import {
  SiReact, SiNextdotjs, SiTypescript, SiJavascript, SiPython, SiSupabase, SiPostgresql,
  SiTailwindcss, SiFastapi, SiDocker, SiGit, SiGithubactions, SiHtml5, SiCss3, SiPhp,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";

const grupos = [
  { nome: "Front-end", itens: [["React", SiReact], ["Next.js", SiNextdotjs], ["TypeScript", SiTypescript], ["JavaScript", SiJavascript], ["Tailwind", SiTailwindcss], ["HTML", SiHtml5], ["CSS", SiCss3]] },
  { nome: "Back-end e dados", itens: [["Python", SiPython], ["FastAPI", SiFastapi], ["Supabase", SiSupabase], ["PostgreSQL", SiPostgresql], ["Java", FaJava], ["PHP", SiPhp]] },
  { nome: "Ferramentas", itens: [["Git", SiGit], ["GitHub Actions", SiGithubactions], ["Docker", SiDocker]] },
];

const numeros = [
  { valor: "280 h", rotulo: "no sistema entregue à Montesc" },
  { valor: "101", rotulo: "testes só nas regras do banco" },
  { valor: "30+", rotulo: "repositórios no GitHub" },
  { valor: "2028", rotulo: "conclusão da graduação" },
];

export default function Sobre() {
  return (
    <section className="section" id="sobre">
      <div className="container">
        <SectionTitle num="01">Sobre mim</SectionTitle>

        <div className="sobre__grid">
          <div className="sobre__texto reveal">
            <p>
              Sou de Itajaí, SC, curso <strong>Engenharia de Software no Instituto Infnet</strong> e
              tenho formação técnica em <strong>Informática pelo Senai/SC</strong>.
            </p>
            <p>
              Aprendo melhor construindo coisas que resolvem problemas de verdade: um sistema de
              estoque e financeiro para uma empresa, um app de despesas que minha família usa e um
              robô que procura vagas por mim todo dia. Gosto de deixar regra de negócio testada,
              commits organizados e README que explica o porquê.
            </p>
            <p>
              Agora estou estudando <span className="accent">Pentest Web</span>,{" "}
              <span className="accent">segurança de agentes de IA</span> e modelagem preditiva.
            </p>

            <div className="numeros">
              {numeros.map((n) => (
                <div className="numero" key={n.rotulo}>
                  <strong className="grad">{n.valor}</strong>
                  <span>{n.rotulo}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="skills reveal">
            {grupos.map((g) => (
              <div className="skills__grupo" key={g.nome}>
                <h3 className="mono">{g.nome}</h3>
                <ul>
                  {g.itens.map(([nome, Icon]) => (
                    <li key={nome}><Icon aria-hidden="true" /> {nome}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
