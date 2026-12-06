import { ArrowUpRight, Gauge, LayoutTemplate, PlugZap } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";

const capabilities = [
  {
    Icon: LayoutTemplate,
    title: "Interface sob medida",
    detail: "Layout responsivo e identidade visual aplicada do primeiro acesso ao painel.",
    tools: "Figma · React · Tailwind CSS",
  },
  {
    Icon: Gauge,
    title: "Movimento com propósito",
    detail: "Renderizações 3D e transições que ajudam a apresentar produtos e explicar serviços.",
    tools: "Blender · Framer Motion",
  },
  {
    Icon: PlugZap,
    title: "Integrações ao seu negócio",
    detail: "Banco de dados, pagamentos e painéis conforme a operação que o projeto precisa atender.",
    tools: "Supabase · PostgreSQL · Mercado Pago",
  },
];

export function TechStack() {
  return (
    <Section aria-label="Design e tecnologia" className="studio-section">
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
        <div>
          <SectionHeading label="Design e tecnologia" title="Bonito de ver." highlight="Prático de usar." align="left" />
          <ul className="studio-capabilities mt-8">
            {capabilities.map(({ Icon, title, detail, tools }, i) => (
              <li key={title}>
                <Reveal delay={i * 0.07} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5">
                  <span className="studio-icon"><Icon size={18} aria-hidden /></span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-1">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-2">{detail}</p>
                    <p className="mono mt-2 text-[11px] text-sky-200">{tools}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
        <Reveal variant="scale">
          <div className="studio-art">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/3d/stack-chip.webp" alt="" width={920} height={760} loading="lazy" decoding="async" />
            <a href="#portfolio" className="btn-ghost studio-art-link">
              Ver projetos <ArrowUpRight size={16} aria-hidden />
            </a>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
