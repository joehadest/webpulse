import { ArrowDown, ArrowUpRight, MoveDown } from "lucide-react";
import { PulseScene } from "./pulse-scene";

export function Hero() {
  return (
    <section id="hero" aria-label="Apresentação" className="wp-hero">
      <PulseScene />
      <div className="wp-wrap wp-intro">
        <div className="wp-copy">
          <div className="wp-label">
            <svg
              width="45"
              height="20"
              viewBox="0 0 45 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M0 11h12l4-6 5 13L27 2l4 9h14" />
            </svg>
            Estúdio de software
          </div>
          <h1>
            Software
            <br />
            <span>sob medida.</span>
          </h1>
          <p>
            Criamos sites, lojas virtuais e sistemas de gestão que simplificam o
            dia a dia da sua empresa.
          </p>
          <div className="wp-actions">
            <a href="#contato" className="wp-cta">
              Iniciar projeto <ArrowUpRight size={20} />
            </a>
            <a href="#portfolio" className="wp-link">
              Ver projetos <ArrowDown size={17} />
            </a>
          </div>
        </div>
        <div className="wp-object" data-pose="hero" aria-hidden />
        <div className="wp-bottom">
          <a href="#servicos">
            <MoveDown size={18} />
            Role para explorar
          </a>
          <span className="wp-signature" aria-hidden>
            W–01 <i /> Pulse
          </span>
        </div>
      </div>
    </section>
  );
}
