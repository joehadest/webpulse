import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { Showreel } from "./showreel";

export function Hero() {
  return (
    <section id="hero" aria-labelledby="intro-title" className="intro">
      <div className="landing-wrap intro-inner">
        <div className="intro-copy">
          <p className="intro-label">
            <svg
              width="40"
              height="23"
              viewBox="0 0 40 23"
              fill="none"
              aria-hidden
            >
              <path
                className="pulse-trace"
                d="M1 12h9l4-8 6 16 6-18 4 10h9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="1"
              />
            </svg>
            Estúdio de software
          </p>
          <h1 id="intro-title">
            <span className="hero-line">
              <span>Sites e sistemas</span>
            </span>
            <span className="hero-line">
              <span className="hero-accent">sob medida.</span>
            </span>
          </h1>
          <p className="intro-lead">
            Desenvolvemos sites, lojas virtuais e sistemas de gestão para o seu
            negócio.
          </p>
          <div className="intro-actions">
            <a href="#contato" className="landing-button">
              Solicitar orçamento <ArrowUpRight aria-hidden size={20} />
            </a>
            <a href="#portfolio" className="landing-button secondary">
              Ver projetos <ArrowDown aria-hidden size={18} />
            </a>
          </div>
        </div>
        <div className="intro-poster" aria-hidden />
        <div className="intro-bottom">
          <a href="#servicos">
            <span className="scroll-track" aria-hidden />
            Role para explorar
          </a>
          <div className="film-actions">
            <Showreel />
            <button
              className="motion-toggle"
              aria-label="Pausar animações"
              hidden
            >
              <Pause size={15} fill="currentColor" aria-hidden />
              <Play size={15} fill="currentColor" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
