import { useState } from "react";
import SectionTitle from "./Section";
import { FaWhatsapp, FaLinkedin, FaGithub } from "react-icons/fa";
import { FiMail, FiCopy, FiCheck } from "react-icons/fi";

const EMAIL = "bernardo.moraes1727@gmail.com";

export default function Contato() {
  const [copiado, setCopiado] = useState(false);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section className="section" id="contato">
      <div className="container container--narrow contato">
        <SectionTitle num="04">Contato</SectionTitle>
        <div className="contato__box reveal">
          <h3>Vamos conversar?</h3>
          <p>
            Estou buscando uma vaga de <strong>estágio</strong> ou <strong>desenvolvedor júnior</strong>,
            remoto ou em Itajaí e região. Respondo rápido.
          </p>

          <div className="contato__email">
            <a href={`mailto:${EMAIL}`} className="btn btn--primary"><FiMail /> Enviar e-mail</a>
            <button className="btn btn--outline" onClick={copiar}>
              {copiado ? <><FiCheck /> Copiado!</> : <><FiCopy /> Copiar e-mail</>}
            </button>
          </div>

          <div className="contato__redes">
            <a href="https://wa.me/5547999929294" target="_blank" rel="noreferrer"><FaWhatsapp /> (47) 99992-9294</a>
            <a href="https://www.linkedin.com/in/bernardo-de-moraes" target="_blank" rel="noreferrer"><FaLinkedin /> LinkedIn</a>
            <a href="https://github.com/Bernardoeleuterio" target="_blank" rel="noreferrer"><FaGithub /> GitHub</a>
          </div>
        </div>
      </div>
    </section>
  );
}
