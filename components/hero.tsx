import { Pause, Play } from "lucide-react";
import { BootStatus, BootTrace } from "./boot-screen";

export function Hero() {
  return (
    <section id="hero" aria-labelledby="intro-title" className="intro">
      <h1 id="intro-title" className="sr-only">
        WebPulse
      </h1>
      <div className="intro-poster" aria-hidden>
        <BootTrace />
      </div>
      <BootStatus />
      <div className="landing-wrap intro-bottom">
        <a href="#servicos" className="intro-next" aria-label="Ver serviços">
          <svg
            width="16"
            height="40"
            viewBox="0 0 16 40"
            fill="none"
            aria-hidden
          >
            <path d="M8 1v37m-6-6 6 6 6-6" stroke="currentColor" />
          </svg>
        </a>
        <button className="motion-toggle" aria-label="Pausar animações" hidden>
          <Pause size={15} fill="currentColor" aria-hidden />
          <Play size={15} fill="currentColor" aria-hidden />
        </button>
      </div>
    </section>
  );
}
