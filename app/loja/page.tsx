import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { SiteChrome } from "@/components/site-chrome";

import { ModelCards } from "@/components/modelos/model-cards";
import { formatBRL, getActiveProducts, intervalLabel } from "@/lib/catalog";
import { isSupabaseConfigured } from "@/lib/catalog-fallback";
import { createClient } from "@/lib/supabase/server";
import { descricaoDoProduto } from "@/lib/modelos";
import type { Plan } from "@/lib/database.types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Loja",
  alternates: { canonical: "/loja" },
  description:
    "Teste o cardápio digital e a loja virtual da WebPulse antes de assinar. Pagamento pelo Mercado Pago.",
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
            <p className="section-label">Planos</p>
            <h2 className="studio-title">Quanto custa?</h2>
            <p className="studio-lead">
              Escolha o período de cobrança. Após a confirmação do Mercado Pago,
              o acesso ao sistema aparece no seu painel.
            </p>
            <Link href="/#contato" className="inline-flex py-5 text-sky-300">
              Precisa de um projeto sob medida? ↗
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
            {!products.length && (
              <p role="status">Nenhum sistema disponível no momento.</p>
            )}
          </div>
        </section>
      </div>
    </SiteChrome>
  );
}
