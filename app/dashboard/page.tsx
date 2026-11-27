import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check, FolderKanban, Layers } from "lucide-react";
import { AccountHeader } from "@/components/account/account-header";
import { FormMessage } from "@/components/auth/form-message";
import { CancelButton } from "@/components/dashboard/cancel-button";
import { PayQuoteButton } from "@/components/dashboard/pay-quote-button";
import { SiteChrome } from "@/components/site-chrome";
import { formatBRL, getAccessUrls, getUserSubscriptions, intervalLabel } from "@/lib/catalog";
import { isSupabaseConfigured } from "@/lib/catalog-fallback";
import { formatBRLFromCents } from "@/lib/quote-engine";
import { getUserQuotes } from "@/lib/quotes";
import { displayName } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import type {
  Profile,
  ProjectQuote,
  ProjectQuoteStatus,
  SubscriptionStatus,
} from "@/lib/database.types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Painel",
  description: "Seus projetos, assinaturas e acessos WebPulse.",
  robots: { index: false },
};

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

const subStatus: Record<SubscriptionStatus, { label: string; pill: string }> = {
  pending: { label: "Aguardando pagamento", pill: "pill-amber" },
  active: { label: "Ativa", pill: "pill-green" },
  past_due: { label: "Pagamento pendente", pill: "pill-orange" },
  canceled: { label: "Cancelada", pill: "pill-muted" },
};

const quoteStatus: Record<ProjectQuoteStatus, { label: string; pill: string }> = {
  draft: { label: "Rascunho", pill: "pill-muted" },
  awaiting_payment: { label: "Aguardando pagamento", pill: "pill-amber" },
  paid: { label: "Pago · na fila", pill: "pill-sky" },
  in_progress: { label: "Em produção", pill: "pill-violet" },
  done: { label: "Entregue", pill: "pill-green" },
  refunded: { label: "Estornado", pill: "pill-red" },
  canceled: { label: "Cancelado", pill: "pill-muted" },
};

const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso))
    : null;

/** Linha de progresso do orçamento: Pagamento → Produção → Entrega. */
function QuoteProgress({ status }: { status: ProjectQuoteStatus }) {
  const steps = ["Pagamento", "Produção", "Entrega"];
  // índice da etapa atual; etapas anteriores ficam concluídas
  const current =
    status === "awaiting_payment" || status === "draft" ? 0 : status === "done" ? 3 : 1;

  return (
    <ol className="quote-progress" aria-label="Andamento do projeto">
      {steps.map((step, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li key={step} className={cn("quote-step", `is-${state}`)} aria-current={state === "current" ? "step" : undefined}>
            <span className="quote-step-dot">{state === "done" && <Check className="h-3 w-3" strokeWidth={3} />}</span>
            <span className="quote-step-label">{step}</span>
          </li>
        );
      })}
    </ol>
  );
}

function QuoteCard({ quote, delay }: { quote: ProjectQuote; delay: number }) {
  const answers = quote.answers as { businessGoal?: string; monthly_init_point?: string | null };
  const status = quoteStatus[quote.status] ?? quoteStatus.draft;
  const inFlow = !["refunded", "canceled"].includes(quote.status);
  const setupPaid = ["paid", "in_progress", "done"].includes(quote.status);
  const monthlyActive = quote.monthly_status === "active";

  return (
    <li className="account-card auth-in" style={d(delay)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold tracking-tight text-1">
            {quote.project_type === "landing" ? "Landing / site" : "Sistema com banco"}
          </h3>
          <p className="mono mt-1 text-xs text-3">
            {quote.setup_cents > 0 && <>Criação {formatBRLFromCents(quote.setup_cents)} · </>}
            {formatBRLFromCents(quote.monthly_cents)}/mês · pedido em {formatDate(quote.created_at)}
          </p>
        </div>
        <span className={cn("pill", status.pill)}>{status.label}</span>
      </div>

      {answers.businessGoal && (
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-2">“{answers.businessGoal}”</p>
      )}

      {inFlow && <QuoteProgress status={quote.status} />}

      {(quote.status === "paid" || quote.status === "in_progress") && (
        <p className="mt-4 text-sm text-2">Prazo: até 2 semanas após a confirmação do pagamento.</p>
      )}
      {quote.status === "refunded" && (
        <p className="mt-4 text-sm text-2">O pagamento foi estornado. Se não reconhece isso, fale com a gente no WhatsApp.</p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3 empty:hidden">
        {quote.status === "awaiting_payment" && <PayQuoteButton quoteId={quote.id} />}

        {quote.project_type === "landing" && setupPaid && quote.status !== "done" && (
          monthlyActive ? (
            <span className="pill pill-green">Manutenção mensal ativa</span>
          ) : answers.monthly_init_point ? (
            <a href={answers.monthly_init_point} className="btn-ghost h-10 px-5 text-sm">
              Ativar manutenção mensal
            </a>
          ) : null
        )}
      </div>
    </li>
  );
}

function EmptyState({
  icon: Icon,
  title,
  body,
  href,
  cta,
}: {
  icon: typeof Layers;
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="account-empty auth-in" style={d(0.2)}>
      <span className="icon-tile h-11 w-11 text-sky-300">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </span>
      <p className="mt-4 font-display text-lg font-semibold tracking-tight text-1">{title}</p>
      <p className="mx-auto mt-1.5 max-w-[42ch] text-sm leading-relaxed text-2">{body}</p>
      <Link href={href} className="btn-primary group mt-6 h-10 px-5 text-sm">
        {cta}
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { checkout?: string; quote?: string };
}) {
  if (!isSupabaseConfigured()) {
    return (
      <SiteChrome>
        <div className="mx-auto max-w-lg px-[var(--gutter)] py-24 text-center">
          <h1 className="font-display text-3xl font-semibold">Painel</h1>
          <p className="mt-4 text-[var(--text-2)]">
            Configure as variáveis do Supabase para ativar autenticação e assinaturas.
          </p>
        </div>
      </SiteChrome>
    );
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

  const [subscriptions, quotes, { data: profileRow }] = await Promise.all([
    getUserSubscriptions(user.id),
    getUserQuotes(user.id),
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
  ]);
  const profile = profileRow as Profile | null;
  const name = displayName(profile, user.email);

  // Link de acesso só para assinaturas ATIVAS (lido pelo servidor).
  const active = subscriptions.filter((s) => s.status === "active");
  const accessUrls = await getAccessUrls(
    active.map((s) => s.plan?.product?.id).filter((id): id is string => Boolean(id)),
  );

  const openQuotes = quotes.filter((q) => !["refunded", "canceled"].includes(q.status));
  const nextCharge = active
    .map((s) => s.current_period_end)
    .filter((v): v is string => Boolean(v))
    .sort()[0];

  const checkoutMessage =
    searchParams.checkout === "success"
      ? {
          tone: "success" as const,
          text: searchParams.quote
            ? "Recebemos o retorno do Mercado Pago. Assim que o pagamento for confirmado (costuma levar segundos), o orçamento abaixo muda para “Pago”."
            : "Recebemos o retorno do Mercado Pago. Assim que a assinatura for confirmada, o acesso aparece abaixo.",
        }
      : searchParams.checkout === "pending"
        ? { tone: "info" as const, text: "Pagamento em análise pelo Mercado Pago. O status atualiza sozinho quando for aprovado." }
        : searchParams.checkout === "failure"
          ? { tone: "error" as const, text: "O pagamento não foi concluído. Você pode tentar de novo pelo botão “Concluir pagamento”." }
          : null;

  return (
    <SiteChrome userEmail={user.email} profile={profile}>
      <div className="account-stage">
        <div aria-hidden className="auth-glow" />
        <div className="shell relative py-12 md:py-16">
          <AccountHeader
            name={name}
            email={user.email ?? ""}
            company={profile?.company}
            avatarUrl={profile?.avatar_url}
            active="overview"
          />

          {checkoutMessage && (
            <FormMessage tone={checkoutMessage.tone} message={checkoutMessage.text} className="mt-8 max-w-3xl" />
          )}

          {/* Resumo */}
          <dl className="spec-grid account-summary auth-in mt-10 grid-cols-1 sm:grid-cols-3" style={d(0.15)}>
            <div className="spec-cell p-5">
              <dt className="mono text-[11px] uppercase tracking-[0.08em] text-3">Projetos</dt>
              <dd className="mt-2 font-display text-3xl font-semibold tabular text-1">{openQuotes.length}</dd>
            </div>
            <div className="spec-cell p-5">
              <dt className="mono text-[11px] uppercase tracking-[0.08em] text-3">Assinaturas ativas</dt>
              <dd className="mt-2 font-display text-3xl font-semibold tabular text-1">{active.length}</dd>
            </div>
            <div className="spec-cell p-5">
              <dt className="mono text-[11px] uppercase tracking-[0.08em] text-3">Próxima cobrança</dt>
              <dd className="mt-2 font-display text-3xl font-semibold tabular text-1">
                {formatDate(nextCharge)?.slice(0, 5) ?? "—"}
              </dd>
            </div>
          </dl>

          {/* Projetos */}
          <section className="mt-14" aria-labelledby="projetos">
            <div className="flex items-end justify-between gap-4">
              <h2 id="projetos" className="font-display text-xl font-semibold tracking-tight text-1">
                Projetos sob medida
              </h2>
              <Link href="/#contato" className="link-u text-sm text-sky-300">
                Novo orçamento
              </Link>
            </div>

            {quotes.length === 0 ? (
              <EmptyState
                icon={FolderKanban}
                title="Nenhum projeto ainda"
                body="Responda o questionário de orçamento: em poucos minutos você vê o valor e pode pagar pelo site."
                href="/#contato"
                cta="Fazer orçamento"
              />
            ) : (
              <ul className="mt-5 space-y-4">
                {quotes.map((quote, i) => (
                  <QuoteCard key={quote.id} quote={quote} delay={0.2 + i * 0.06} />
                ))}
              </ul>
            )}
          </section>

          {/* Assinaturas */}
          <section className="mt-14" aria-labelledby="assinaturas">
            <div className="flex items-end justify-between gap-4">
              <h2 id="assinaturas" className="font-display text-xl font-semibold tracking-tight text-1">
                Assinaturas
              </h2>
              <Link href="/loja" className="link-u text-sm text-sky-300">
                Ver loja
              </Link>
            </div>

            {subscriptions.length === 0 ? (
              <EmptyState
                icon={Layers}
                title="Nenhuma assinatura"
                body="Sistemas prontos para usar, com pagamento mensal ou anual pelo Mercado Pago."
                href="/loja"
                cta="Conhecer os sistemas"
              />
            ) : (
              <ul className="mt-5 space-y-4">
                {subscriptions.map((sub, i) => {
                  const product = sub.plan?.product;
                  const status = subStatus[sub.status];
                  const accessUrl = sub.status === "active" && product ? accessUrls[product.id] : undefined;
                  const renews = formatDate(sub.current_period_end);

                  return (
                    <li key={sub.id} className="account-card auth-in" style={d(0.25 + i * 0.06)}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-display text-lg font-semibold tracking-tight text-1">
                            {product?.name ?? "Produto"}
                          </h3>
                          <p className="mono mt-1 text-xs text-3">
                            Plano {sub.plan?.name}
                            {sub.plan && ` · ${formatBRL(sub.plan.price_cents)}/${intervalLabel(sub.plan.interval)}`}
                            {sub.status === "active" && renews && ` · renova em ${renews}`}
                          </p>
                        </div>
                        <span className={cn("pill", status.pill)}>{status.label}</span>
                      </div>

                      {accessUrl && (
                        <div className="access-panel">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-1">Acesso liberado</p>
                            {product?.access_notes && (
                              <p className="mt-1 text-sm leading-relaxed text-2">{product.access_notes}</p>
                            )}
                          </div>
                          <a href={accessUrl} target="_blank" rel="noopener noreferrer" className="btn-primary group h-10 shrink-0 px-5 text-sm">
                            Abrir sistema
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </a>
                        </div>
                      )}

                      {sub.status === "pending" && (
                        <p className="mt-4 text-sm text-2">
                          Assim que o Mercado Pago confirmar o pagamento, o acesso aparece aqui.
                        </p>
                      )}
                      {sub.status === "past_due" && (
                        <p className="mt-4 text-sm text-2">
                          O Mercado Pago não conseguiu cobrar a renovação. Atualize o cartão por lá para manter o acesso.
                        </p>
                      )}

                      {sub.status === "active" && (
                        <div className="mt-5 border-t border-[var(--line)] pt-4">
                          <CancelButton subscriptionId={sub.id} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </SiteChrome>
  );
}
