"use client";

import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Section } from "@/components/ui/section";

interface Step {
  number: string;
  title: string;
  description: string;
}

const steps: Step[] = [
  {
    number: "01",
    title: "Conversa",
    description:
      "Você me conta o que precisa. Eu entendo seu negócio, seu público e o objetivo do projeto. Sem compromisso e sem custo.",
  },
  {
    number: "02",
    title: "Proposta",
    description:
      "Escopo, prazo e valor por escrito. Você aprova tudo antes de eu escrever a primeira linha de código.",
  },
  {
    number: "03",
    title: "Desenvolvimento",
    description:
      "Acompanhe o progresso com link de preview a cada etapa. Ajustes durante o caminho, sem surpresa no final.",
  },
  {
    number: "04",
    title: "Entrega",
    description:
      "Projeto no ar, domínio configurado e treinamento de uso. Suporte incluso para o período combinado.",
  },
];

export function Process() {
  return (
    <Section id="processo">
      <SectionHeading
        index="03"
        label="Como funciona"
        title="Do primeiro contato"
        highlight="ao site no ar."
        subtitle="Um processo simples e transparente. Você sabe exatamente em que etapa estamos e o que vem depois."
      />

      <ol className="process-gallery mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 md:mt-16">
        {steps.map((step, i) => (
          <li key={step.number} className="process-card">
            <Reveal delay={i * 0.07} className="flex h-full flex-col">
              <div className="process-art" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/3d/process-${i + 1}.webp`} alt="" width={484} height={304} loading="lazy" decoding="async" />
              </div>
              <div className="px-5 pb-6 pt-4 xl:px-6">
                <span className="mono text-xs text-sky-300">Etapa {step.number}</span>
                <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-1">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-2">{step.description}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
