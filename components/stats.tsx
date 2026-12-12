import { siteConfig } from "@/lib/site-config";
import { Chapter, Sculpture } from "./chapter";
import { Reveal } from "./ui/reveal";

export function Stats() {
  return (
    <section id="sobre" className="wp-section">
      <div className="wp-wrap">
        <div className="wp-duo">
          <Sculpture pose="studio" caption="W–03   /   Identidade" />
          <div className="wp-content">
            <Chapter index="03" label="Sobre a WebPulse">
              Do seu lado, <em>do início ao código.</em>
            </Chapter>
            <p className="wp-body">
              A WebPulse é um estúdio brasileiro de design e desenvolvimento de
              software. Trabalhamos diretamente com quem conhece a operação e
              com as pessoas que vão usar o produto.
            </p>
            <p className="wp-body">
              Você conversa com quem desenvolve, acompanha as entregas por um
              link privado e recebe o código-fonte e os acessos do projeto.
            </p>
          </div>
        </div>
        <dl className="wp-metrics">
          {siteConfig.stats.map(({ value, label }, i) => (
            <Reveal key={label} delay={i * 0.06}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
