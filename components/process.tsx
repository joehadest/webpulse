import { ArrowUpRight } from "lucide-react";
import { whatsappLink } from "@/lib/site-config";
import { Showreel } from "./showreel";

const steps = [
  [
    "Conversa",
    "Base traseira",
    "Você nos mostra como trabalha e o que quer mudar. Juntos, definimos quem vai usar o produto e o que precisa estar na primeira versão.",
  ],
  [
    "Proposta",
    "Chassi e aletas",
    "Detalhamos as funções, o preço e o prazo por escrito. Você confere a proposta antes de decidir.",
  ],
  [
    "Design e desenvolvimento",
    "Núcleo óptico",
    "Enviamos uma prévia por link privado. Você testa as telas no seu celular ou computador e pede ajustes durante o desenvolvimento.",
  ],
  [
    "Publicação",
    "Face em titânio",
    "Colocamos o projeto no ar e ensinamos sua equipe a usar o sistema. O código, o domínio e os acessos ficam com você.",
  ],
] as const;

export function Process() {
  return (
    <section id="sobre" className="landing-wrap assembly">
      <div className="assembly-intro">
        <p className="landing-label">Sobre a WebPulse</p>
        <h2 className="landing-heading">
          Da ideia <br />
          <span>ao lançamento.</span>
        </h2>
        <p className="landing-body">
          Somos um estúdio brasileiro de design e desenvolvimento de software.
          Na WebPulse, você fala direto com quem desenha as telas e escreve o
          código.
        </p>
        <div className="assembly-actions">
          <a
            className="landing-link"
            href={whatsappLink("Olá! Quero contar minha ideia para a WebPulse.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            Conversar com a equipe <ArrowUpRight size={18} aria-hidden />
          </a>
          <Showreel />
        </div>
      </div>
      <ol id="processo" className="assembly-steps">
        {steps.map(([title, component, text], i) => (
          <li data-step key={title}>
            <span className="step-index" aria-hidden>
              0{i + 1}
            </span>
            <div>
              <p className="step-part" aria-hidden>
                {component}
              </p>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
