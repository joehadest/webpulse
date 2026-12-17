import { ArrowUpRight } from "lucide-react";
import { TechCarousel } from "./tech-carousel";

export function TechStack() {
  return (
    <section
      id="tecnologia"
      className="stack"
      aria-label="Tecnologias que usamos"
    >
      <div className="landing-wrap tech-feature">
        <div>
          <p className="landing-label">Tecnologia e sistemas</p>
          <h2 className="landing-heading">
            Do pedido <br /> <span>à entrega.</span>
          </h2>
          <p className="landing-body">
            Um pedido entra pelo site, atualiza o estoque e aparece na tela de
            quem vai fazer a entrega. Criamos sistemas que conectam cada etapa
            do seu negócio às ferramentas que você já usa.
          </p>
          <a href="#contato" className="landing-link">
            Planejar meu sistema <ArrowUpRight size={18} aria-hidden />
          </a>
        </div>
      </div>
      <div className="landing-wrap tech-strip">
        <p>
          Tecnologias
          <br /> que usamos
        </p>
        <TechCarousel />
      </div>
    </section>
  );
}
