import { Sculpture } from "./chapter";
import { ProjectLink } from "./project-link";
import { projects } from "@/lib/projects";

const restaurant = projects.find((p) => p.scene === "kabanas")!;

export function TechStack() {
  return (
    <section id="tecnologia" className="wp-section">
      <div className="wp-wrap wp-engineering">
        <div className="wp-content">
          <p className="wp-kicker">Engenharia / Boteco Kabanas Beer</p>
          <h2 className="wp-title">
            O caminho de <em>um pedido.</em>
          </h2>
          <ol>
            <li>
              <h3>Na mesa</h3>
              <p>
                O cliente abre o cardápio pelo QR Code. A interface em Next.js
                organiza bebidas e porções e permite incluir observações no
                pedido.
              </p>
            </li>
            <li>
              <h3>Na cozinha</h3>
              <p>
                O painel recebe o pedido em tempo real via Supabase. A equipe
                acompanha o preparo e pode imprimir a comanda.
              </p>
            </li>
            <li>
              <h3>No caixa</h3>
              <p>
                O atendente confere o consumo da mesa. A gestão reúne fechamento
                de caixa, estoque e relatórios de vendas.
              </p>
            </li>
          </ol>
          <div className="wp-actions">
            <a
              className="wp-link"
              href={restaurant.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir cardápio ↗
            </a>
            <ProjectLink scene={restaurant.scene}>Ver projeto</ProjectLink>
          </div>
        </div>
        <Sculpture pose="tech" />
      </div>
    </section>
  );
}
