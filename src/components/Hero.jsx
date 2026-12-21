import { useEffect, useState } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { FiArrowDown, FiMapPin } from "react-icons/fi";

const papeis = ["apps web com React e Next.js", "automações em Python", "sistemas com Supabase e Postgres", "ferramentas que eu mesmo uso todo dia"];

function useTypewriter(frases) {
  const reduzido =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [texto, setTexto] = useState(reduzido ? frases[0] : "");
  useEffect(() => {
    if (reduzido) return;
    let i = 0, pos = 0, apagando = false, timer;
    const tick = () => {
      const atual = frases[i];
      pos += apagando ? -1 : 1;
      setTexto(atual.slice(0, pos));
      let espera = apagando ? 35 : 70;
      if (!apagando && pos === atual.length) { apagando = true; espera = 1800; }
      else if (apagando && pos === 0) { apagando = false; i = (i + 1) % frases.length; espera = 300; }
      timer = setTimeout(tick, espera);
    };
    timer = setTimeout(tick, 500);
    return () => clearTimeout(timer);
  }, [frases, reduzido]);
  return texto;
}

export default function Hero() {
  const texto = useTypewriter(papeis);

  return (
    <section className="hero" id="top">
      <div className="hero__glow" aria-hidden="true" />
      <div className="container hero__grid">
        <div className="hero__content">
          <p className="hero__status">
            <span className="dot" /> Disponível para estágio e vaga júnior
          </p>
          <h1>
            Bernardo de Moraes <span className="grad">Eleuterio</span>
          </h1>
          <p className="hero__role mono">
            Eu construo <span className="accent">{texto}</span>
            <span className="caret" aria-hidden="true">|</span>
          </p>
          <p className="hero__desc">
            Desenvolvedor júnior e estudante de Engenharia de Software no Infnet. Gosto de resolver
            problemas reais: já entreguei um sistema que roda numa empresa e mantenho automações que
            uso todos os dias.
          </p>
          <div className="hero__actions">
            <a className="btn btn--primary" href="#projetos">Ver projetos</a>
            <a className="btn btn--outline" href="https://github.com/Bernardoeleuterio" target="_blank" rel="noreferrer">
              <FaGithub /> GitHub
            </a>
            <a className="btn btn--ghost" href="https://www.linkedin.com/in/bernardo-de-moraes" target="_blank" rel="noreferrer">
              <FaLinkedin /> LinkedIn
            </a>
          </div>
          <p className="hero__loc"><FiMapPin /> Itajaí, SC — remoto ou presencial na região</p>
        </div>

        <div className="hero__card" aria-hidden="true">
          <div className="win">
            <div className="win__bar"><span /><span /><span /><em>sobre-mim.ts</em></div>
            <pre className="win__code mono">
<span className="k">const</span> <span className="v">bernardo</span> = {"{"}{"\n"}
{"  "}<span className="p">cargo</span>: <span className="s">"Dev Júnior"</span>,{"\n"}
{"  "}<span className="p">curso</span>: <span className="s">"Eng. de Software"</span>,{"\n"}
{"  "}<span className="p">stack</span>: [<span className="s">"React"</span>, <span className="s">"Next.js"</span>,{"\n"}
{"          "}<span className="s">"Python"</span>, <span className="s">"Supabase"</span>],{"\n"}
{"  "}<span className="p">estudando</span>: [<span className="s">"Pentest Web"</span>,{"\n"}
{"              "}<span className="s">"Segurança de IA"</span>],{"\n"}
{"  "}<span className="p">disponivel</span>: <span className="k">true</span>,{"\n"}
{"}"};
            </pre>
          </div>
        </div>
      </div>
      <a href="#sobre" className="hero__scroll" aria-label="Rolar para Sobre"><FiArrowDown /></a>
    </section>
  );
}
