import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Sobre from "./components/Sobre";
import Projetos from "./components/Projetos";
import Jornada from "./components/Jornada";
import Contato from "./components/Contato";
import Footer from "./components/Footer";
import useReveal from "./hooks/useReveal";
import useTrechoDoEndereco from "./hooks/useTrechoDoEndereco";

export default function App() {
  useReveal();
  useTrechoDoEndereco();
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Sobre />
        <Projetos />
        <Jornada />
        <Contato />
      </main>
      <Footer />
    </>
  );
}
