"use client";

import { MessageCircle } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Section } from "@/components/ui/section";
import { whatsappLink } from "@/lib/site-config";

const services = [
  {
    title: "Sites institucionais",
    description:
      "A cara da sua empresa na internet: rápido, no Google, com o domínio no seu nome.",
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
      "Conecto o que você já usa e tiro o trabalho repetido do dia a dia.",
    points: ["APIs", "WhatsApp", "Relatórios"],
  },
  {
    title: "Interface",
    description:
      "Navegação óbvia. Bonito importa, mas fácil de usar importa mais.",
    points: ["Mobile", "Identidade", "Acesso"],
  },
  {
    title: "Manutenção",
    description:
      "Já tem site ou sistema? Corrijo, atualizo e acrescento o que faltou.",
    points: ["Bugs", "Novas funções", "Performance"],
  },
];

export function Services() {
  return (
    <Section id="servicos">
      <SectionHeading
        index="02"
        label="Serviços"
        title="O que eu construo."
        highlight="Do site simples ao sistema completo."
        subtitle="Cada projeto é feito do zero, com a tecnologia certa para o que você precisa — sem template, sem construtor de arrastar e soltar."
      />

      <Reveal delay={0.08}>
        <ol className="service-list mt-14 md:mt-20">
          {services.map((service, i) => (
            <li key={service.title} className="service-row">
              <span className="service-index">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-copy">{service.description}</p>
              <p className="service-points">{service.points.join("  ·  ")}</p>
            </li>
          ))}
          <li className="service-row service-row-close">
            <span className="service-index">+</span>
            <h3 className="service-title">Fora da lista</h3>
            <p className="service-copy">
              Me conta a ideia. Se eu não fizer, indico quem faz.
            </p>
            <a
              href={whatsappLink(
                "Olá! Vi os serviços no site da WebPulse e queria conversar sobre uma ideia diferente.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost h-10 px-4 text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </li>
        </ol>
      </Reveal>
    </Section>
  );
}
