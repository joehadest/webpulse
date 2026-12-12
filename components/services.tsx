import { ArrowUpRight } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { Chapter, Sculpture } from "./chapter";
import { ProjectLink } from "./project-link";
import { whatsappLink } from "@/lib/site-config";

const services = [
  [
    "Sites institucionais",
    "Mostre o que a empresa faz com fotos de obras, serviços e um caminho direto para pedir orçamento. Cuidamos do domínio e da estrutura para buscas.",
    "baracho",
    "Conheça a Baracho Industrial",
  ],
  [
    "Lojas virtuais",
    "Da escolha do tamanho ao pagamento, projetamos a compra no celular e o painel onde a equipe acompanha os pedidos.",
    "manto",
    "Explore a loja Seu Manto",
  ],
  [
    "Sistemas de gestão",
    "Organizamos as tarefas de cada pessoa. Em uma oficina, o cliente escolhe o serviço e a equipe administra os horários e a fila de veículos.",
    "shellton",
    "Veja a agenda da Shellton",
  ],
  [
    "Integrações",
    "Conectamos as etapas que consomem tempo da equipe, como levar um pedido da mesa ao painel da cozinha e à impressão no caixa.",
    "kabanas",
    "Veja o Boteco Kabanas Beer",
  ],
  [
    "Design de interfaces",
    "Desenhamos a navegação a partir da decisão que o visitante precisa tomar. Em um evento, isso inclui conferir as atrações por dia e encontrar os ingressos.",
    "pmd",
    "Veja o Camarote PMD",
  ],
  [
    "Manutenção e evolução",
    "Podemos corrigir falhas no projeto atual, revisar o carregamento das páginas e planejar novas funções. Envie o link e conte o que precisa mudar.",
  ],
];

export function Services() {
  return (
    <section id="servicos" className="wp-section">
      <div className="wp-wrap wp-duo">
        <div className="wp-content">
          <Chapter label="Serviços">
            O que você precisa <em>resolver?</em>
          </Chapter>
          <Accordion
            type="single"
            collapsible
            defaultValue={services[0][0]}
            className="wp-list"
          >
            {services.map(([title, description, scene, link]) => (
              <AccordionItem key={title} value={title}>
                <AccordionTrigger>{title}</AccordionTrigger>
                <AccordionContent>
                  <p>{description}</p>
                  {scene ? (
                    <ProjectLink scene={scene}>{link}</ProjectLink>
                  ) : (
                    <a
                      className="wp-case-link"
                      href={whatsappLink(
                        "Olá! Quero conversar sobre a manutenção do meu projeto.",
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Falar sobre manutenção <ArrowUpRight size={17} />
                    </a>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <a
            className="wp-link"
            href={whatsappLink(
              "Olá! Queria conversar sobre uma ideia diferente.",
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            Conversar sobre outra ideia <ArrowUpRight size={17} />
          </a>
        </div>
        <Sculpture pose="services" />
      </div>
    </section>
  );
}
