import SectionTitle from "./Section";
import { destaques, outros } from "../data/projetos";
import { FaGithub } from "react-icons/fa";
import { FiExternalLink, FiFolder, FiCheck, FiPlay } from "react-icons/fi";

function Visual({ visual }) {
  if (visual.tipo === "celular") {
    return (
      <div className="phone">
        <img src={visual.img} alt={visual.alt} loading="lazy" />
      </div>
    );
  }
  return (
    <div className="win win--project">
      <div className="win__bar"><span /><span /><span /><em>{visual.titulo || "terminal"}</em></div>
      <div className="win__code mono">
        {visual.linhas.map((l, i) => (
          <div key={i} className={`line ${l.c || ""}`}>
            {l.p && <span className="line__p">{l.p} </span>}
            {l.t}
          </div>
        ))}
      </div>
    </div>
  );
}

function Links({ repo, demo, live }) {
  if (!repo && !demo && !live) return null;
  return (
    <div className="links">
      {repo && <a href={repo} target="_blank" rel="noreferrer" aria-label="Código no GitHub"><FaGithub /> Código</a>}
      {demo && <a href={demo}><FiPlay aria-hidden="true" /> Abrir demo</a>}
      {live && <a href={live} target="_blank" rel="noreferrer" aria-label="Ver online"><FiExternalLink /> Ver online</a>}
    </div>
  );
}

export default function Projetos() {
  return (
    <section className="section" id="projetos">
      <div className="container">
        <SectionTitle num="02">Projetos em destaque</SectionTitle>

        <div className="destaques">
          {destaques.map((p, i) => (
            <article className={`destaque reveal ${i % 2 ? "destaque--rev" : ""}`} key={p.titulo}>
              <div className="destaque__visual"><Visual visual={p.visual} /></div>
              <div className="destaque__info">
                <p className="destaque__tag mono">{p.tag}</p>
                <h3>{p.titulo}</h3>
                <p className="destaque__resumo">{p.resumo}</p>
                <ul className="destaque__pontos">
                  {p.pontos.map((pt) => <li key={pt}><FiCheck aria-hidden="true" /> {pt}</li>)}
                </ul>
                <ul className="stack mono">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                <Links repo={p.repo} demo={p.demo} live={p.live} />
              </div>
            </article>
          ))}
        </div>

        <h3 className="outros__titulo reveal">Outros projetos</h3>
        <div className="outros">
          {outros.map((p) => (
            <article className="card reveal" key={p.titulo}>
              <div className="card__top">
                <FiFolder className="card__icon" aria-hidden="true" />
                <Links repo={p.repo} demo={p.demo} live={p.live} />
              </div>
              <h4>{p.titulo}</h4>
              <p>{p.desc}</p>
              <ul className="stack mono">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
            </article>
          ))}
        </div>

        <p className="ver-mais reveal">
          <a className="btn btn--outline" href="https://github.com/Bernardoeleuterio?tab=repositories" target="_blank" rel="noreferrer">
            Ver todos no GitHub
          </a>
        </p>
      </div>
    </section>
  );
}
