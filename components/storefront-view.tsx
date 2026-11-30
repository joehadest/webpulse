"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { Art3d } from "@/components/ui/art-3d";
import { formatBRL, intervalLabel } from "@/lib/catalog-format";
import type { ProductWithPlans } from "@/lib/database.types";

const perks = [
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
        subtitle="Responda um questionário rápido: indicamos o plano ideal, você confirma e o acesso aparece no painel após o pagamento."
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

                <p className="lead mt-4 max-w-[42ch]">{featured.description}</p>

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

            {/* Âncora visual: painel do produto */}
            <div className="relative flex min-h-[280px] flex-col justify-between bg-[var(--background)] p-6 md:min-h-[360px] md:p-8">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(14,165,233,0.12),transparent_50%)]"
              />

              <div className="relative flex items-center justify-between gap-4">
                <p className="mono text-[11px] uppercase tracking-[0.08em] text-3">
                  Prévia do painel
                </p>
                <p className="mono inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.08em] text-sky-300/90">
                  <span aria-hidden className="live-dot" />
                  Pronto para assinar
                </p>
              </div>

              <figure className="storefront-stage relative mx-auto mt-8 w-full max-w-md flex-1">
                <div className="storefront-chrome mb-3 flex items-center gap-2">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                  </span>
                  <span className="mono truncate rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-[10px] text-3">
                    app.webpulseservicos.com
                  </span>
                </div>
                <div className="aspect-[240/140] overflow-hidden rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface-raised)] p-1 shadow-[var(--shadow-md)]">
                  <Art3d name="dashboard" alt="" />
                </div>
              </figure>

              <dl className="relative mt-8 grid grid-cols-3 gap-3 border-t border-white/[0.07] pt-5">
                {[
                  { label: "Planos", value: String(featured.plans.length) },
                  { label: "Moeda", value: "BRL" },
                  { label: "Modelo", value: "SaaS" },
                ].map((item) => (
                  <div key={item.label}>
                    <dt className="mono text-[10px] uppercase tracking-[0.08em] text-3">
                      {item.label}
                    </dt>
                    <dd className="mt-1 font-display text-lg font-semibold tracking-tight text-1">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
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
                        {product.description}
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
