import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, LockKeyhole } from "lucide-react";
import { SiteChrome } from "@/components/site-chrome";

import { ModelCards } from "@/components/modelos/model-cards";
import { formatBRL, getActiveProducts, intervalLabel } from "@/lib/catalog";
import { isSupabaseConfigured } from "@/lib/catalog-fallback";
import { createClient } from "@/lib/supabase/server";
import { descricaoDoProduto } from "@/lib/modelos";
import { whatsappLink } from "@/lib/site-config";
import type { Plan } from "@/lib/database.types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Planos WebPulse",
  alternates: { canonical: "/loja" },
  description:
    "Planos WebPulse mensal ou anual para sites mais simples e com banco de dados, além de projetos sob medida com animações 3D e landing pages exclusivas.",
};

/** Quantos meses o plano anual economiza em relação ao mensal. */
function annualSavings(plans: Plan[]) {
  const monthly = plans.find((p) => p.interval === "month");
  const yearly = plans.find((p) => p.interval === "year");
  if (!monthly || !yearly) return null;
  const months = 12 - yearly.price_cents / monthly.price_cents;
  return Number.isInteger(months) && months > 0 && months < 12 ? months : null;
}

export default async function LojaPage() {
  const products = await getActiveProducts();

  let userEmail: string | null = null;
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;
  }

  return (
    <SiteChrome userEmail={userEmail}>
      <div className="shell">
        <ModelCards />
        <section id="planos" className="plan-list">
          <div>
            <p className="section-label">Planos WebPulse</p>
            <h2 className="studio-title">Quanto custa?</h2>
            <p className="studio-lead">
              Escolha o período de cobrança dos Planos WebPulse (site mais
              simples ou com banco de dados) ou solicite um projeto sob medida
              com valor a combinar.
            </p>
            <Link href="/#contato" className="inline-flex py-5 text-sky-300">
              Quer um site 3D ou landing page sob medida? ↗
            </Link>
          </div>
          <div>
            {products.map((product) => {
              const savings = annualSavings(product.plans);
              return (
                <article key={product.id} className="plan-product">
                  <h3>{product.name}</h3>
                  <p>{descricaoDoProduto(product)}</p>
                  <dl>
                    {product.plans.map((plan) => (
                      <div key={plan.id}>
                        <dt>{plan.name}</dt>
                        <dd>
                          {formatBRL(plan.price_cents)}
                          <small> / {intervalLabel(plan.interval)}</small>
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {savings && (
                    <p>O valor anual equivale a {12 - savings} mensalidades.</p>
                  )}
                  <Link href={`/loja/${product.slug}`} className="btn-primary">
                    Escolher plano <ArrowRight size={17} />
                  </Link>
                  <p className="flex items-start gap-2">
                    <LockKeyhole size={16} className="mt-1 shrink-0" />
                    Pagamento pelo Mercado Pago. Cancele a renovação no painel.
                  </p>
                </article>
              );
            })}
            <article className="plan-product">
              <h3>Projeto sob medida</h3>
              <p>
                Para sites com animações 3D, landing pages exclusivas e projetos
                personalizados feitos do zero para a sua marca.
              </p>
              <dl>
                <div>
                  <dt>Investimento</dt>
                  <dd>
                    A combinar <small>conforme escopo</small>
                  </dd>
                </div>
              </dl>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link href="/#contato" className="btn-primary !mt-0">
                  Solicitar orçamento <ArrowRight size={17} />
                </Link>
                <a
                  href={whatsappLink(
                    "Olá! Quero combinar um projeto sob medida (site 3D / landing page) com a WebPulse.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-300 hover:text-sky-200"
                >
                  Falar no WhatsApp <ArrowUpRight size={16} aria-hidden />
                </a>
              </div>
            </article>
            {!products.length && (
              <p role="status">Nenhum plano disponível no momento.</p>
            )}
          </div>
        </section>
      </div>
    </SiteChrome>
  );
}
