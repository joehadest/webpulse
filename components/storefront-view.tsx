"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { formatBRL, intervalLabel } from "@/lib/catalog-format";
import { MODELOS, descricaoDoProduto } from "@/lib/modelos";
import type { ProductWithPlans } from "@/lib/database.types";

const perks = [
  "Cardápio digital ou loja virtual",
  "Pagamento via Mercado Pago",
  "Acesso liberado no painel",
  "Cancele quando quiser",
];

export function StorefrontView({ products }: { products: ProductWithPlans[] }) {
  if (!products.length) return null;

  const featured = products[0];
  const others = products.slice(1);
  const monthly =
    featured.plans.find((p) => p.interval === "month") ?? featured.plans[0];
  const yearly = featured.plans.find((p) => p.interval === "year");

  return (
    <Section id="sistemas" aria-label="Sistemas para assinar">
      <SectionHeading
        index="01"
        label="Sistemas prontos"
        title="Assine e use."
        highlight="Sem esperar o projeto sob medida."
        subtitle="Teste o modelo, responda um questionário rápido e assine. O acesso aparece no painel após o pagamento."
      />

      <Reveal delay={0.1}>
        <article className="storefront mt-14 overflow-hidden rounded-[var(--radius-xl)] border border-[var(--line)] shadow-[var(--shadow-lg)] md:mt-20">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
            {/* Cópia comercial */}
            <div className="relative flex flex-col justify-between gap-10 border-b border-[var(--line)] bg-[var(--surface)] p-7 md:p-10 lg:border-b-0 lg:border-r">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(56,189,248,0.1),transparent_55%)]"
              />

              <div className="relative">
                <p className="eyebrow mb-4">
                  <span className="eyebrow-index">★</span>
                  <span aria-hidden className="eyebrow-rule" />
                  Em destaque · Assinatura
                </p>

                <h3 className="font-display text-[clamp(2rem,1.4rem+2.2vw,3.25rem)] font-bold tracking-[-0.04em] text-1">
                  {featured.name}
                </h3>

                <p className="lead mt-4 max-w-[42ch]">{descricaoDoProduto(featured)}</p>

                <ul className="mt-8 space-y-3">
                  {perks.map((perk) => (
                    <li
                      key={perk}
                      className="flex items-center gap-3 text-[0.9375rem] text-2"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-sky-400/30 bg-sky-400/10 text-sky-300">
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative space-y-6">
                {monthly && (
                  <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
                    <div>
                      <p className="mono text-[11px] uppercase tracking-[0.08em] text-3">
                        a partir de
                      </p>
                      <p className="mt-1 font-display text-4xl font-bold tracking-[-0.04em] text-1 tabular">
                        {formatBRL(monthly.price_cents)}
                        <span className="ml-1 text-base font-medium text-3">
                          /{intervalLabel(monthly.interval)}
                        </span>
                      </p>
                    </div>
                    {yearly && (
                      <p className="mono pb-1.5 text-[12px] text-3">
                        ou {formatBRL(yearly.price_cents)}/
                        {intervalLabel(yearly.interval)}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href={`/loja/${featured.slug}`}
                    className="btn-primary group h-12 px-6"
                  >
                    Descobrir meu plano
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    href="/login?next=/conta"
                    className="btn-ghost h-12 px-6 text-[var(--text-2)]"
                  >
                    Minha conta
                  </Link>
                </div>
              </div>
            </div>

            {/* O que a pessoa leva: os modelos para testar */}
            <div className="relative flex flex-col bg-[var(--background)] p-6 md:p-8">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(14,165,233,0.12),transparent_50%)]"
              />

              <p className="mono relative text-[11px] uppercase tracking-[0.08em] text-3">
                Veja o que você assina
              </p>

              <ul className="relative mt-6 grid flex-1 grid-cols-2 content-center gap-4 md:gap-6">
                {MODELOS.map((modelo) => (
                  <li key={modelo.slug}>
                    <Link href={`/modelos/${modelo.slug}`} className="group flex h-full flex-col items-center text-center">
                      <span className="model-phone w-full max-w-[11rem] transition-transform duration-500 group-hover:-translate-y-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={modelo.previa} alt={modelo.previaAlt} width={390} height={780} loading="lazy" decoding="async" />
                      </span>
                      <span className="mt-4 font-display text-base font-semibold tracking-tight text-1 md:text-lg">
                        {modelo.nome}
                      </span>
                      <span className="mt-1 inline-flex items-center gap-1.5 text-sm text-sky-300">
                        Testar modelo
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </Reveal>

      {others.length > 0 && (
        <Reveal delay={0.18}>
          <ul className="mt-6 divide-y divide-white/[0.07] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--line)]">
            {others.map((product) => {
              const starting = product.plans[0];
              return (
                <li key={product.id}>
                  <Link
                    href={`/loja/${product.slug}`}
                    className="group flex flex-col gap-3 px-6 py-5 transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-display text-lg font-semibold text-1">
                        {product.name}
                      </p>
                      <p className="mt-1 max-w-[48ch] text-sm text-2">
                        {descricaoDoProduto(product)}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-3 text-sm text-sky-300">
                      {starting && (
                        <span className="mono text-3">
                          desde {formatBRL(starting.price_cents)}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 transition-transform duration-300 group-hover:translate-x-0.5">
                        Ver planos
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Reveal>
      )}
    </Section>
  );
}
