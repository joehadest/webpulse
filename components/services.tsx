import { ArrowUpRight } from "lucide-react";
import { ProjectLink } from "./project-link";
import { whatsappLink } from "@/lib/site-config";

const services = [
  {
    title: "Sites e landing pages",
    layer: "Frontplate · Titânio",
    description:
      "Apresente seus serviços, mostre trabalhos anteriores e receba pedidos de orçamento direto no WhatsApp.",
    project: "baracho",
  },
  {
    title: "Lojas virtuais",
    layer: "Óptica · Núcleo Ion",
    description:
      "Venda pelo celular ou computador. Seu cliente escolhe o produto, paga e acompanha o pedido na própria loja.",
    project: "manto",
  },
  {
    title: "Sistemas de gestão",
    layer: "Chassi · Arquitetura",
    description:
      "Conecte agendas, pedidos e estoque em um painel que acompanha a rotina da sua equipe.",
    project: "shellton",
  },
];

export function Services() {
  return (
    <section
      id="servicos"
      aria-label="Serviços"
      className="landing-wrap services"
    >
      {services.map(({ title, layer, description, project }, index) => (
        <article key={title} data-service>
          <div className="service-copy">
            <p className="landing-label">
              Serviços <span>0{index + 1} / 03</span>
              <em className="layer-tag">{layer}</em>
            </p>
            <h2 className="landing-heading">
              {title}
              <span>.</span>
            </h2>
            <span className="service-meter" aria-hidden />
            <p className="landing-body">{description}</p>
            <ProjectLink scene={project}>Ver projeto</ProjectLink>
          </div>
        </article>
      ))}
      <div className="offer-extra">
        <p>
          Também cuidamos do design, das integrações e da manutenção do seu
          site.
        </p>
        <a
          className="landing-link"
          target="_blank"
          rel="noopener noreferrer"
          href={whatsappLink("Olá! Quero conversar sobre o meu site atual.")}
        >
          Falar sobre meu site <ArrowUpRight size={17} aria-hidden />
        </a>
      </div>
    </section>
  );
}
