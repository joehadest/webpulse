"use client";

import { ArrowUpRight } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { Chapter, Sculpture } from "./chapter";
import { whatsappLink } from "@/lib/site-config";

const services = [
  {
    title: "Sites institucionais",
    description:
      "Apresente o seu trabalho com páginas rápidas, preparadas para o Google e com o domínio no seu nome.",
    points: ["Design exclusivo", "SEO técnico", "Domínio configurado"],
  },
  {
    title: "Lojas e e-commerce",
    description:
      "Catálogo, carrinho e checkout. Do produto à confirmação do pedido.",
    points: ["Mercado Pago", "Painel de pedidos", "Estoque"],
  },
  {
    title: "Sistemas de gestão",
    description:
      "O que hoje vive em planilha vira painel, com usuários e dados ao vivo.",
    points: ["Dashboard", "Multiusuário", "Tempo real"],
  },
  {
    title: "Integrações",
    description:
      "Sincronizamos pedidos, pagamentos e mensagens entre os aplicativos que você já usa.",
    points: ["APIs", "WhatsApp", "Relatórios"],
  },
  {
    title: "Design de interfaces",
    description:
      "Testamos os caminhos que o cliente percorre, da primeira visita ao fechamento do pedido.",
    points: ["Mobile", "Identidade", "Acesso"],
  },
  {
    title: "Manutenção",
    description:
      "Corrigimos falhas, melhoramos o desempenho e desenvolvemos novas funções para seu site ou sistema.",
    points: ["Bugs", "Novas funções", "Performance"],
  },
];

export function Services() {
  return (
    <section id="servicos" className="wp-section">
      <div className="wp-wrap wp-duo">
        <div className="wp-content">
          <Chapter index="01" label="Serviços">
            O que <em>criamos.</em>
          </Chapter>
          <Accordion
            type="single"
            collapsible
            defaultValue={services[0].title}
            className="wp-list"
          >
            {services.map(({ title, description, points }, i) => (
              <AccordionItem key={title} value={title}>
                <AccordionTrigger>
                  <span className="wp-count">0{i + 1}</span>
                  {title}
                </AccordionTrigger>
                <AccordionContent>
                  {description}
                  <div className="wp-tags">{points.join("  /  ")}</div>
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
            Tem outra ideia? Fale conosco <ArrowUpRight size={17} />
          </a>
        </div>
        <Sculpture pose="services" caption="W–02   /   Estrutura" />
      </div>
    </section>
  );
}
