import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { FormMessage } from "@/components/auth/form-message";
import { SiteChrome } from "@/components/site-chrome";
import { BriefingList } from "@/components/quote/briefing-list";
import { requireAdmin } from "@/lib/admin";
import { formatBRL, intervalLabel } from "@/lib/catalog";
import { isPrimaryPlanSlug } from "@/lib/catalog-fallback";
import { refCode } from "@/lib/payment-contact";
import {
  billingOf,
  formatBRLFromCents,
  freeMaintenanceUntil,
  maintenanceActive,
  quotePriceText,
} from "@/lib/quote-engine";
import { createServiceClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import type {
  MonthlyStatus,
  Plan,
  Product,
  ProjectQuote,
  ProjectQuoteStatus,
  Subscription,
  SubscriptionStatus,
} from "@/lib/database.types";
import { cancelQuoteMonthly, cancelSubscriptionAdmin, updateQuoteStatus } from "./actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

const quoteStatus: Record<ProjectQuoteStatus, { label: string; pill: string }> = {
  draft: { label: "Rascunho", pill: "pill-muted" },
  awaiting_payment: { label: "Aguardando pagamento", pill: "pill-amber" },
  paid: { label: "Pago · na fila", pill: "pill-sky" },
  in_progress: { label: "Em produção", pill: "pill-violet" },
  done: { label: "Entregue", pill: "pill-green" },
  refunded: { label: "Estornado", pill: "pill-red" },
  canceled: { label: "Cancelado", pill: "pill-muted" },
};

const monthlyLabel: Record<MonthlyStatus, { label: string; pill: string }> = {
  pending: { label: "Assinatura não ativada", pill: "pill-muted" },
  active: { label: "Assinatura ativa", pill: "pill-green" },
  paused: { label: "Assinatura pausada", pill: "pill-orange" },
  canceled: { label: "Assinatura cancelada", pill: "pill-muted" },
};

const subStatus: Record<SubscriptionStatus, { label: string; pill: string }> = {
  pending: { label: "Aguardando pagamento", pill: "pill-amber" },
  active: { label: "Ativa", pill: "pill-green" },
  past_due: { label: "Pagamento pendente", pill: "pill-orange" },
  canceled: { label: "Cancelada", pill: "pill-muted" },
};

const FILTERS = [
  { id: "", label: "Todos" },
  { id: "awaiting_payment", label: "Aguardando" },
  { id: "paid", label: "Na fila" },
  { id: "in_progress", label: "Em produção" },
  { id: "done", label: "Entregues" },
  { id: "closed", label: "Cancelados" },
] as const;

const OK_TEXT: Record<string, string> = {
  status: "Status do pedido atualizado.",
  mensal: "Assinatura do pedido cancelada.",
  assinatura: "Assinatura cancelada.",
};
const WARN_TEXT: Record<string, string> = {
  invalido: "Ação inválida.",
  "nao-encontrado": "Pedido não encontrado.",
  erro: "Não foi possível salvar. Tente de novo.",
  mp: "O Mercado Pago não confirmou o cancelamento. Nada foi alterado aqui — tente de novo ou cancele pelo painel do Mercado Pago.",
};

const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/Sao_Paulo",
      }).format(new Date(iso))
    : "—";

/** Número do cliente para wa.me (assume Brasil quando vier sem DDI). */
function clientWhatsapp(raw: string | null | undefined, message: string) {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (digits.length < 10) return null;
  const full = digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(message)}`;
}

type SubRow = Subscription & {
  plan: (Plan & { product: Pick<Product, "name" | "slug"> | null }) | null;
};

export default async function AdminPage({
  searchParams: query,
}: {
  searchParams: Promise<{ status?: string; ok?: string; aviso?: string; pedido?: string }>;
}) {
  const searchParams = await query;
  const user = await requireAdmin();
  const admin = createServiceClient();

  const [{ data: quoteRows }, { data: subRows }, { data: usersPage }] = await Promise.all([
    admin.from("project_quotes").select("*").order("created_at", { ascending: false }).limit(300),
    admin
      .from("subscriptions")
      .select("*, plan:plans(*, product:products(name, slug))")
      .order("created_at", { ascending: false })
      .limit(300),
    admin.auth.admin.listUsers({ perPage: 1000 }),
  ]);

  const quotes = (quoteRows ?? []) as ProjectQuote[];
  const subs = (subRows ?? []) as SubRow[];
  const emailById = new Map((usersPage?.users ?? []).map((u) => [u.id, u.email ?? ""]));

  const count = (s: ProjectQuoteStatus) => quotes.filter((q) => q.status === s).length;
  // Só assinaturas confirmadas pelo Mercado Pago; anual entra dividida por 12.
  const monthlyRevenue =
    quotes
      .filter((q) => q.monthly_status === "active" && !["canceled", "refunded"].includes(q.status))
      .reduce((sum, q) => sum + (billingOf(q) === "annual" ? Math.round(q.monthly_cents / 12) : q.monthly_cents), 0) +
    subs
      .filter((s) => s.status === "active" && s.plan)
      .reduce((sum, s) => sum + (s.plan!.interval === "year" ? Math.round(s.plan!.price_cents / 12) : s.plan!.price_cents), 0);

  const filter = FILTERS.some((f) => f.id === searchParams.status) ? searchParams.status! : "";
  const visible = quotes.filter((q) =>
    filter === ""
      ? q.status !== "draft"
      : filter === "closed"
        ? q.status === "canceled" || q.status === "refunded"
        : q.status === filter,
  );

  const okText = searchParams.ok ? OK_TEXT[searchParams.ok] : null;
  const warnText = searchParams.aviso ? WARN_TEXT[searchParams.aviso] : null;

  return (
    <SiteChrome userEmail={user.email}>
      <div className="account-stage">
        <div className="shell relative py-12 md:py-16">
          <header className="account-header">
            <p className="eyebrow auth-in" style={d(0)}>
              <span className="eyebrow-index">●</span>
              <span aria-hidden className="eyebrow-rule" />
              Admin
            </p>
            <div className="auth-in mt-5 flex flex-wrap items-end justify-between gap-4" style={d(0.06)}>
              <h1 className="font-display text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] font-semibold leading-tight tracking-[-0.03em] text-1">
                Pedidos e assinaturas
              </h1>
              <Link href="/dashboard" className="link-u inline-flex items-center gap-1.5 text-sm text-sky-300">
                <ArrowLeft className="h-3.5 w-3.5" />
                Minha área
              </Link>
            </div>
          </header>

          {okText && <FormMessage tone="success" message={okText} className="mt-8 max-w-3xl" />}
          {warnText && <FormMessage tone="error" message={warnText} className="mt-8 max-w-3xl" />}

          <dl className="spec-grid account-summary auth-in mt-10 grid-cols-2 lg:grid-cols-4" style={d(0.12)}>
            {[
              ["Aguardando pagamento", String(count("awaiting_payment"))],
              ["Pagos · na fila", String(count("paid"))],
              ["Em produção", String(count("in_progress"))],
              ["Receita mensal", formatBRLFromCents(monthlyRevenue)],
            ].map(([label, value]) => (
              <div key={label} className="spec-cell p-5">
                <dt className="mono text-[11px] uppercase tracking-[0.08em] text-3">{label}</dt>
                <dd className="mt-2 font-display text-2xl font-semibold tabular text-1 md:text-3xl">{value}</dd>
              </div>
            ))}
          </dl>

          {/* Pedidos sob medida */}
          <section className="mt-14" aria-labelledby="pedidos">
            <h2 id="pedidos" className="font-display text-xl font-semibold tracking-tight text-1">
              Projetos sob medida
            </h2>

            <nav aria-label="Filtrar pedidos" className="account-tabs mt-4">
              {FILTERS.map((f) => (
                <Link
                  key={f.id || "all"}
                  href={f.id ? `/admin?status=${f.id}` : "/admin"}
                  aria-current={filter === f.id ? "page" : undefined}
                  className={cn("account-tab", filter === f.id && "is-active")}
                >
                  {f.label}
                </Link>
              ))}
            </nav>

            {visible.length === 0 ? (
              <p className="mt-6 text-sm text-3">Nenhum pedido aqui.</p>
            ) : (
              <ul className="mt-5 space-y-4">
                {visible.map((quote) => {
                  const answers = quote.answers as Parameters<typeof BriefingList>[0]["answers"] & {
                    name?: string;
                  };
                  const status = quoteStatus[quote.status] ?? quoteStatus.draft;
                  const monthly = monthlyLabel[quote.monthly_status ?? "pending"];
                  const name = quote.contact_name || answers.name || "Cliente";
                  const accountEmail = quote.user_id ? emailById.get(quote.user_id) : null;
                  const ref = refCode(quote.id);
                  const wa = clientWhatsapp(
                    quote.contact_whatsapp,
                    `Olá, ${name.split(" ")[0]}! Aqui é da WebPulse, sobre o seu pedido ${ref}.`,
                  );
                  const diagnosis = quote.diagnosis as { title?: string } | null;
                  const highlighted = searchParams.pedido === quote.id;

                  return (
                    <li key={quote.id} id={`pedido-${quote.id}`} className={cn("account-card", highlighted && "is-highlighted")}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-display text-lg font-semibold tracking-tight text-1">
                            {name} ·{" "}
                            {quote.project_type === "landing"
                              ? "Planos WebPulse · Site simples"
                              : "Planos WebPulse · Com banco de dados"}
                          </h3>
                          <p className="mono mt-1 text-xs text-3">
                            {ref} · {formatDate(quote.created_at)}
                            {" · "}
                            {quotePriceText(quote)}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span className={cn("pill", status.pill)}>{status.label}</span>
                          {quote.setup_cents === 0 && (
                            <span className={cn("pill", monthly.pill)}>{monthly.label}</span>
                          )}
                          {quote.setup_cents > 0 && quote.setup_paid_at && (
                            <span className="pill pill-muted">
                              {maintenanceActive(freeMaintenanceUntil(quote.setup_paid_at))
                                ? `Manutenção grátis até ${formatDate(freeMaintenanceUntil(quote.setup_paid_at).toISOString()).slice(0, 8)}`
                                : "Manutenção avulsa"}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-2">
                        {wa ? (
                          <a href={wa} target="_blank" rel="noopener noreferrer" className="wa-link">
                            <MessageCircle className="h-4 w-4" aria-hidden />
                            {quote.contact_whatsapp}
                          </a>
                        ) : (
                          quote.contact_whatsapp && <span>{quote.contact_whatsapp}</span>
                        )}
                        {quote.contact_email && <span className="break-all">{quote.contact_email}</span>}
                        {accountEmail && accountEmail !== quote.contact_email && (
                          <span className="break-all text-3">conta: {accountEmail}</span>
                        )}
                        {diagnosis?.title && <span className="text-3">Diagnóstico: {diagnosis.title}</span>}
                      </div>

                      <details className="admin-details" open={highlighted || undefined}>
                        <summary>Briefing do cliente</summary>
                        <BriefingList projectType={quote.project_type} answers={answers} />
                      </details>

                      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--line)] pt-4">
                        <form action={updateQuoteStatus} className="flex flex-wrap items-end gap-2">
                          <input type="hidden" name="id" value={quote.id} />
                          <input type="hidden" name="filter" value={filter} />
                          <label className="block">
                            <span className="mono mb-1.5 block text-[11px] uppercase tracking-[0.08em] text-3">
                              Andamento
                            </span>
                            <select name="status" defaultValue={quote.status} className="field admin-select">
                              <option value="awaiting_payment">Aguardando pagamento</option>
                              <option value="paid">Pago · na fila</option>
                              <option value="in_progress">Em produção</option>
                              <option value="done">Entregue</option>
                              <option value="canceled">Cancelado</option>
                              <option value="refunded">Estornado</option>
                            </select>
                          </label>
                          <button type="submit" className="btn-ghost h-11 px-4 text-sm">
                            Salvar
                          </button>
                        </form>

                        {(quote.monthly_status === "active" || quote.monthly_status === "paused") && (
                            <details className="admin-confirm">
                              <summary>Cancelar assinatura</summary>
                              <form action={cancelQuoteMonthly} className="mt-2 flex flex-wrap items-center gap-2">
                                <input type="hidden" name="id" value={quote.id} />
                                <span className="text-sm text-2">Cancela a cobrança no Mercado Pago.</span>
                                <button type="submit" className="btn-ghost h-9 border-red-400/30 px-3 text-sm text-red-200">
                                  Confirmar cancelamento
                                </button>
                              </form>
                            </details>
                          )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Assinaturas da loja */}
          <section className="mt-14" aria-labelledby="assinaturas-admin">
            <h2 id="assinaturas-admin" className="font-display text-xl font-semibold tracking-tight text-1">
              Assinaturas da loja
            </h2>
            {subs.length === 0 ? (
              <p className="mt-6 text-sm text-3">Nenhuma assinatura ainda.</p>
            ) : (
              <ul className="mt-5 space-y-3">
                {subs.map((sub) => {
                  const status = subStatus[sub.status];
                  return (
                    <li key={sub.id} className="account-card py-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-1">
                            {sub.plan?.product?.slug &&
                            isPrimaryPlanSlug(sub.plan.product.slug)
                              ? "Planos WebPulse"
                              : (sub.plan?.product?.name ?? "Produto")}{" "}
                            · plano {sub.plan?.name}
                          </p>
                          <p className="mono mt-1 break-all text-xs text-3">
                            {refCode(sub.id)} · {emailById.get(sub.user_id) ?? "—"}
                            {sub.plan && ` · ${formatBRL(sub.plan.price_cents)}/${intervalLabel(sub.plan.interval)}`}
                            {sub.current_period_end && ` · renova ${formatDate(sub.current_period_end).slice(0, 8)}`}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className={cn("pill", status.pill)}>{status.label}</span>
                          {(sub.status === "active" || sub.status === "past_due") && (
                            <details className="admin-confirm">
                              <summary>Cancelar</summary>
                              <form action={cancelSubscriptionAdmin} className="mt-2">
                                <input type="hidden" name="id" value={sub.id} />
                                <button type="submit" className="btn-ghost h-9 border-red-400/30 px-3 text-sm text-red-200">
                                  Confirmar cancelamento
                                </button>
                              </form>
                            </details>
                          )}
                        </div>
                      </div>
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
