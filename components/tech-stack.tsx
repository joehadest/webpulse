import type { CSSProperties } from "react";
import { Figma, ArrowUpRight } from "lucide-react";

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
        <ul>
          <li
            className="stack-next"
            aria-label="Next.js"
            style={{ "--i": 0 } as CSSProperties}
          >
            <svg viewBox="0 0 134 28" aria-hidden>
              <path
                fill="currentColor"
                d="M0 0h5l19 27h-5L4 6v21H0zm18 0h4v18l-4-6zm11 0h21v4H29zm0 11.5h19v4H29zM29 23h21v4H29zM54 0h5l9 11 9-11h5L71 13.5 82 27h-5l-9-11-9 11h-5l11-13.5zM84 0h25v4H98.5v23h-4V4H84z"
              />
              <text
                x="104"
                y="27"
                fontSize="17"
                fontWeight="700"
                fill="currentColor"
              >
                .js
              </text>
            </svg>
          </li>
          <li className="stack-react" style={{ "--i": 1 } as CSSProperties}>
            <svg viewBox="-12 -11 24 22" aria-hidden>
              <circle r="2" fill="currentColor" />
              {[0, 60, 120].map((angle) => (
                <ellipse
                  key={angle}
                  rx="11"
                  ry="4.25"
                  stroke="currentColor"
                  fill="none"
                  transform={`rotate(${angle})`}
                />
              ))}
            </svg>
            React
          </li>
          <li className="stack-ts" style={{ "--i": 2 } as CSSProperties}>
            <b aria-hidden>TS</b>TypeScript
          </li>
          <li className="stack-supa" style={{ "--i": 3 } as CSSProperties}>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M13.2 1.8c0-1.5-1.7-2-2.6-.8L.7 13.6c-.8 1-.1 2.4 1.1 2.4h10.7l.7-14.2Z" />
              <path
                opacity=".8"
                d="M11 22.2c-.1 1.5 1.6 2 2.5.9l9.9-12.7c.8-1 .1-2.4-1.1-2.4H11.6L11 22.2Z"
              />
            </svg>
            supabase
          </li>
          <li className="stack-vercel" style={{ "--i": 4 } as CSSProperties}>
            <svg viewBox="0 0 32 28" fill="currentColor" aria-hidden>
              <path d="M16 0 32 28H0Z" />
            </svg>
            Vercel
          </li>
          <li className="stack-figma" style={{ "--i": 5 } as CSSProperties}>
            <Figma aria-hidden />
            Figma
          </li>
        </ul>
      </div>
    </section>
  );
}
