import { Sculpture } from "./chapter";
import { Reveal } from "./ui/reveal";

const steps = [
  [
    "Conversa",
    "Você mostra como trabalha hoje e onde perde tempo. Na primeira conversa, gratuita, definimos quem vai usar o produto e o que precisa mudar.",
  ],
  [
    "Proposta",
    "Você recebe por escrito as funções previstas, o prazo e o valor. Com esse escopo em mãos, decide se quer seguir.",
  ],
  [
    "Teste",
    "A cada etapa, enviamos uma prévia por link privado. Você testa no próprio celular ou computador e aponta o que precisa de ajuste.",
  ],
  [
    "Entrega",
    "Publicamos o projeto e mostramos como operá-lo. Você recebe o código-fonte e os acessos, com o domínio registrado no seu nome.",
  ],
];

export function Process() {
  return (
    <section id="processo" className="wp-section">
      <div className="wp-wrap wp-handoff">
        <div className="wp-handoff-intro">
          <Sculpture pose="process" />
        </div>
        <div>
          <h2 className="wp-kicker">Como trabalhamos</h2>
          <ol>
            {steps.map(([title, text], i) => (
              <Reveal key={title} as="li">
                <h3>
                  <span>0{i + 1}</span>
                  {title}
                </h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
