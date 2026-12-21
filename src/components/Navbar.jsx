import { useEffect, useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";

const links = [
  { href: "#sobre", label: "Sobre" },
  { href: "#projetos", label: "Projetos" },
  { href: "#jornada", label: "Jornada" },
  { href: "#contato", label: "Contato" },
];

export default function Navbar() {
  const [aberto, setAberto] = useState(false);
  const [rolou, setRolou] = useState(false);

  useEffect(() => {
    const onScroll = () => setRolou(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`nav ${rolou ? "nav--solid" : ""}`}>
      <div className="nav__inner container">
        <a href="#top" className="nav__brand" onClick={() => setAberto(false)}>
          <span className="mono accent">&lt;</span>bernardo
          <span className="mono accent">/&gt;</span>
        </a>

        <nav className={`nav__links ${aberto ? "nav__links--open" : ""}`}>
          {links.map((l, i) => (
            <a key={l.href} href={l.href} onClick={() => setAberto(false)}>
              <span className="mono accent">0{i + 1}.</span> {l.label}
            </a>
          ))}
          <a
            className="btn btn--outline btn--sm"
            href="https://github.com/Bernardoeleuterio"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </nav>

        <button
          className="nav__toggle"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          aria-expanded={aberto}
          onClick={() => setAberto((v) => !v)}
        >
          {aberto ? <FiX /> : <FiMenu />}
        </button>
      </div>
    </header>
  );
}
