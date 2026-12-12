import { Chapter, Sculpture } from "./chapter";
import { Reveal } from "./ui/reveal";

const steps = [
  [
    "Conversa",
    "Começamos pelo que você quer resolver e por quem vai usar o produto. A primeira conversa é gratuita.",
  ],
  [
    "Proposta",
    "Você recebe o escopo, o prazo e o preço por escrito antes de aprovar o trabalho.",
  ],
  [
    "Desenvolvimento",
    "Enviamos uma prévia a cada etapa. Você testa no próprio dispositivo e pede ajustes durante a construção.",
  ],
  [
    "Entrega",
    "Publicamos o projeto, configuramos o domínio e mostramos como usar o sistema. O suporte segue pelo período combinado.",
  ],
];

export function Process() {
  return (
    <section id="processo" className="wp-section">
      <div className="wp-wrap">
        <div className="wp-row">
          <Chapter index="05" label="Como funciona">
            Da conversa <em>à entrega.</em>
          </Chapter>
          <Sculpture pose="process" />
        </div>
        <ol className="wp-steps">
          {steps.map(([title, copy], i) => (
            <Reveal as="li" key={title} delay={i * 0.08}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/3d/process-${i + 1}.webp`}
                width={484}
                height={304}
                alt=""
                loading="lazy"
              />
              <h3>
                <span className="wp-count">0{i + 1}</span>
                {title}
              </h3>
              <p>{copy}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
