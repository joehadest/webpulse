import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, CreditCard, LayoutDashboard, ListChecks, MousePointerClick } from "lucide-react";
import { SiteChrome } from "@/components/site-chrome";
import { ChromeBar } from "@/components/ui/chrome";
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
  description: "Teste o cardápio digital e a loja virtual da WebPulse antes de assinar. Pagamento pelo Mercado Pago.",
};

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

const steps = [
  { icon: MousePointerClick, title: "Teste o modelo", body: "Veja o que o cliente vê e o que você controla, com dados de exemplo." },
  { icon: ListChecks, title: "Escolha o plano", body: "Um questionário rápido indica o plano certo para o seu caso." },
  { icon: CreditCard, title: "Pague no Mercado Pago", body: "Cartão, Pix ou saldo — o pagamento acontece no ambiente do Mercado Pago." },
  { icon: LayoutDashboard, title: "Acesse pelo painel", body: "Confirmado o pagamento, o link do sistema aparece na sua área." },
];

/** Quantos meses o plano anual economiza em relação ao mensal. */
function annualSavings(plans: Plan[]) {
  const monthly = plans.find((p) => p.interval === "month");
  const yearly = plans.find((p) => p.interval === "year");
  if (!monthly || !yearly) return null;
  const months = Math.round((monthly.price_cents * 12 - yearly.price_cents) / monthly.price_cents);
  return months > 0 ? months : null;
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
      <div className="account-stage">
        <div aria-hidden className="auth-glow" />
        <div className="shell relative py-14 md:py-20">
          <p className="eyebrow auth-in" style={d(0)}>
            <span className="eyebrow-index">●</span>
            <span aria-hidden className="eyebrow-rule" />
            Loja
          </p>
          <h1 className="display-xl auth-in mt-5 max-w-[16ch] text-1" style={d(0.06)}>
            Sistemas prontos.{" "}
            <span className="text-3">Veja antes de assinar.</span>
          </h1>
          <p className="lead auth-in mt-5 max-w-[52ch]" style={d(0.12)}>
            Teste o modelo do sistema que você vai receber. Depois assine por mês ou por ano,
            pelo Mercado Pago: confirmado o pagamento, o acesso aparece na sua área.
          </p>

          <section aria-labelledby="modelos-titulo" className="auth-in mt-14" style={d(0.16)}>
            <h2 id="modelos-titulo" className="font-display text-2xl font-semibold tracking-tight text-1 md:text-3xl">
              O que você assina
            </h2>
            <p className="mt-3 max-w-[64ch] leading-relaxed text-2">
              Um destes sistemas, pronto, com um banco de dados só do seu negócio. Os modelos usam a
              marca WebPulse e produtos de exemplo. Precisa de algo diferente?{" "}
              <Link href="/#contato" className="text-sky-300 underline-offset-4 hover:underline">
                Peça um orçamento sob medida
              </Link>
              .
            </p>
            <div className="mt-7">
              <ModelCards />
            </div>
          </section>

          <h2 className="mt-16 font-display text-2xl font-semibold tracking-tight text-1 md:text-3xl">Planos</h2>

          <div className="mt-7 grid gap-6 lg:grid-cols-12">
            {/* Produtos */}
            <div className="grid gap-6 lg:col-span-7">
              {products.map((product, i) => {
                const starting = product.plans[0];
                const savings = annualSavings(product.plans);
                return (
                  <article key={product.id} className="account-card group auth-in flex flex-col md:p-8" style={d(0.18 + i * 0.06)}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h2 className="font-display text-2xl font-semibold tracking-tight text-1">{product.name}</h2>
                      {savings && <span className="pill pill-green">Anual: {savings} meses grátis</span>}
                    </div>
                    <p className="mt-3 max-w-[56ch] leading-relaxed text-2">{descricaoDoProduto(product)}</p>

                    {product.plans.length > 0 && (
                      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                        {product.plans.map((plan) => (
                          <li key={plan.id} className="area-card">
                            <p className="mono text-[11px] uppercase tracking-[0.08em] text-3">{plan.name}</p>
                            <p className="mt-1.5 font-display text-2xl font-semibold tabular text-1">
                              {formatBRL(plan.price_cents)}
                              <span className="text-sm font-normal text-3">/{intervalLabel(plan.interval)}</span>
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-7 flex flex-wrap items-center gap-4">
                      <Link href={`/loja/${product.slug}`} className="btn-primary group/btn h-11 px-5">
                        Descobrir meu plano
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
                      </Link>
                      {starting && (
                        <span className="mono text-xs text-3">
                          a partir de {formatBRL(starting.price_cents)}/{intervalLabel(starting.interval)}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}

              {products.length === 0 && (
                <div className="account-empty">
                  <p className="font-display text-lg font-semibold text-1">Nenhum sistema disponível agora</p>
                  <p className="mt-1.5 text-sm text-2">Volte em breve — novos sistemas entram aqui.</p>
                </div>
              )}
            </div>

            {/* Como funciona */}
            <aside className="lg:col-span-5">
              <div className="surface auth-in overflow-hidden rounded-[var(--radius-xl)] lg:sticky lg:top-24" style={d(0.24)}>
                <ChromeBar title="loja · como funciona" />
                <ol className="space-y-5 p-6 md:p-7">
                  {steps.map((step, i) => {
                    const Icon = step.icon;
                    return (
                      <li key={step.title} className="flex gap-4">
                        <span className="icon-tile h-10 w-10 shrink-0 text-sky-300">
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                        <div>
                          <p className="font-medium text-1">
                            <span className="mono mr-2 text-xs text-sky-300">0{i + 1}</span>
                            {step.title}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-2">{step.body}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
                <ul className="mono grid gap-2 border-t border-[var(--line)] p-6 text-[11px] text-2 md:px-7">
                  {["Sem fidelidade: cancele pelo painel", "Pagamento processado pelo Mercado Pago", "Dados do cartão ficam só no Mercado Pago"].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-sky-300" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </SiteChrome>
  );
}
