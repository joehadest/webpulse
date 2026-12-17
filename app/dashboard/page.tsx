import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check, FolderKanban, Layers, MessageCircle } from "lucide-react";
import { AccountHeader } from "@/components/account/account-header";
import { FormMessage } from "@/components/auth/form-message";
import { CancelButton } from "@/components/dashboard/cancel-button";
import { PayQuoteButton } from "@/components/dashboard/pay-quote-button";
import { BriefingList } from "@/components/quote/briefing-list";
import { SiteChrome } from "@/components/site-chrome";
import { isAdminUser } from "@/lib/admin";
import { formatBRL, getAccessUrls, getUserSubscriptions, intervalLabel } from "@/lib/catalog";
import { isSupabaseConfigured } from "@/lib/catalog-fallback";
import { orderWhatsappLink, paymentWhatsappLink, refCode } from "@/lib/payment-contact";
import {
  MAINTENANCE_CENTS,
  billingOf,
  formatBRLFromCents,
  freeMaintenanceUntil,
  maintenanceActive,
  quotePriceText,
} from "@/lib/quote-engine";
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

/** Link discreto para o WhatsApp com a mensagem já preenchida. */
function WhatsAppLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="wa-link">
      <MessageCircle className="h-4 w-4" aria-hidden />
      {children}
    </a>
  );
}

const quoteTitle = (quote: ProjectQuote) =>
  quote.project_type === "landing"
    ? "Planos WebPulse · Site simples"
    : "Planos WebPulse · Com banco de dados";

/** Site pago à vista: manutenção grátis por 6 meses, depois avulsa. */
const isUpfront = (quote: ProjectQuote) => quote.setup_cents > 0;

function quoteContactIntro(quote: ProjectQuote) {
  if (quote.status === "awaiting_payment")
    return {
      label: "Dúvidas ou prefere Pix? Fale no WhatsApp",
      intro: "Olá! Tenho um orçamento em aberto no site da WebPulse e queria tirar uma dúvida / combinar o pagamento.",
    };
  if (quote.status === "paid" || quote.status === "in_progress")
    return { label: "Falar sobre o projeto", intro: "Olá! Queria falar sobre o andamento do meu projeto." };
  if (quote.status === "done" && isUpfront(quote))
    return { label: "Pedir manutenção no WhatsApp", intro: "Olá! Preciso de uma manutenção no meu site." };
  if (quote.monthly_status === "active")
    return {
      label: "Alterar ou cancelar assinatura",
      intro: "Olá! Queria alterar ou cancelar a assinatura do meu projeto.",
    };
  return { label: "Falar no WhatsApp", intro: "Olá! Queria falar sobre este pedido." };
}

function QuoteCard({ quote, delay, email }: { quote: ProjectQuote; delay: number; email: string }) {
  const answers = quote.answers as Parameters<typeof BriefingList>[0]["answers"];
  const status = quoteStatus[quote.status] ?? quoteStatus.draft;
  const inFlow = !["refunded", "canceled"].includes(quote.status);
  const delivered = quote.status === "done";
  const freeUntil =
    isUpfront(quote) && quote.setup_paid_at && ["paid", "in_progress", "done"].includes(quote.status)
      ? freeMaintenanceUntil(quote.setup_paid_at)
      : null;
  const freeActive = freeUntil !== null && maintenanceActive(freeUntil);
  const monthlyActive = quote.monthly_status === "active";
  const contact = quoteContactIntro(quote);

  return (
    <li className="account-card auth-in" style={d(delay)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold tracking-tight text-1">
            {quoteTitle(quote)}
          </h3>
          <p className="mono mt-1 text-xs text-3">
            {quotePriceText(quote)} · pedido {refCode(quote.id)} · {formatDate(quote.created_at)}
          </p>
        </div>
        <span className={cn("pill", status.pill)}>{status.label}</span>
      </div>

      {answers.businessGoal && (
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-2">“{answers.businessGoal}”</p>
      )}

      <details className="admin-details max-w-3xl">
        <summary>Seu briefing</summary>
        <BriefingList projectType={quote.project_type} answers={answers} />
      </details>

      {inFlow && <QuoteProgress status={quote.status} />}

      {(quote.status === "paid" || quote.status === "in_progress") && (
        <p className="mt-4 text-sm text-2">Prazo: até 2 semanas após a confirmação do pagamento.</p>
      )}
      {freeUntil && (
        <p className="mt-4 text-sm text-2">
          {freeActive
            ? `Manutenção grátis até ${formatDate(freeUntil.toISOString())}. Depois, ${formatBRLFromCents(MAINTENANCE_CENTS)} por manutenção, só quando precisar.`
            : `O período grátis terminou em ${formatDate(freeUntil.toISOString())}. Cada manutenção custa ${formatBRLFromCents(MAINTENANCE_CENTS)}, sem cobrança automática.`}
        </p>
      )}
      {quote.status === "refunded" && (
        <p className="mt-4 text-sm text-2">O pagamento foi estornado. Se não reconhece isso, fale com a gente no WhatsApp.</p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3 empty:hidden">
        {quote.status === "awaiting_payment" && <PayQuoteButton quoteId={quote.id} />}

        {monthlyActive && !delivered && <span className="pill pill-green">Assinatura ativa</span>}
        {monthlyActive && delivered && (
          <span className="pill pill-green">
            Assinatura {billingOf(quote) === "annual" ? "anual" : "mensal"} ativa
          </span>
        )}

        <WhatsAppLink
          href={orderWhatsappLink({ ref: refCode(quote.id), item: quoteTitle(quote), email, intro: contact.intro })}
        >
          {contact.label}
        </WhatsAppLink>
      </div>
    </li>
  );
}

type Notice = {
  tone: "success" | "info" | "error";
  text: string;
  whatsapp?: { href: string; label: string };
};

/** Retorno do Mercado Pago: status + atalho para confirmar no WhatsApp. */
function PaymentNotice({ notice }: { notice: Notice }) {
  return (
    <div className="payment-notice mt-8 max-w-3xl">
      <FormMessage tone={notice.tone} message={notice.text} />
      {notice.whatsapp && (
        <a
          href={notice.whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-whatsapp group mt-3 h-10 px-5 text-sm"
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          {notice.whatsapp.label}
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      )}
    </div>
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
  searchParams: query,
}: {
  searchParams: Promise<{ checkout?: string; quote?: string; ref?: string }>;
}) {
  const searchParams = await query;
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

  const supabase = await createClient();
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

  // Pedido que acabou de voltar do Mercado Pago (?ref=<id>). Só vale id do
  // próprio usuário: nenhum texto da URL entra na mensagem do WhatsApp.
  const email = user.email ?? "";
  const refId = searchParams.ref;
  const refQuote = refId ? quotes.find((q) => q.id === refId) : undefined;
  const refSub = refId ? subscriptions.find((s) => s.id === refId) : undefined;
  const order = refQuote
    ? {
        ref: refCode(refQuote.id),
        item: quoteTitle(refQuote),
        amount: quotePriceText(refQuote),
      }
    : refSub
      ? {
          ref: refCode(refSub.id),
          item: `${refSub.plan?.product?.name ?? "Sistema"} — plano ${refSub.plan?.name ?? ""}`.trim(),
          amount: refSub.plan
            ? `${formatBRL(refSub.plan.price_cents)}/${intervalLabel(refSub.plan.interval)}`
            : null,
        }
      : null;

  const confirmLink = (status: "success" | "pending") =>
    paymentWhatsappLink({
      ref: order?.ref ?? "—",
      item: order?.item ?? (searchParams.quote ? "Projeto sob medida" : "Assinatura"),
      amount: order?.amount,
      name,
      email,
      status,
    });

  const checkoutMessage: Notice | null =
    searchParams.checkout === "success"
      ? {
          tone: "success",
          text: searchParams.quote
            ? "Pagamento enviado! Assim que o Mercado Pago confirmar (costuma levar segundos), o pedido abaixo muda para “Pago”. Para agilizar, mande o comprovante no WhatsApp."
            : "Pagamento enviado! Assim que o Mercado Pago confirmar a assinatura, o acesso aparece abaixo. Se quiser, mande o comprovante no WhatsApp.",
          whatsapp: { href: confirmLink("success"), label: "Confirmar pagamento no WhatsApp" },
        }
      : searchParams.checkout === "pending"
        ? {
            tone: "info",
            text: "Pagamento em análise pelo Mercado Pago (boleto e Pix podem levar um pouco mais). O status atualiza sozinho quando for aprovado.",
            whatsapp: { href: confirmLink("pending"), label: "Avisar no WhatsApp" },
          }
        : searchParams.checkout === "failure"
          ? {
              tone: "error",
              text: "O pagamento não foi concluído. Você pode tentar de novo pelo botão “Concluir pagamento” ou combinar outra forma pelo WhatsApp.",
              whatsapp: {
                href: orderWhatsappLink({
                  ref: order?.ref ?? "—",
                  item: order?.item ?? "Pedido no site",
                  email,
                  intro: "Olá! Tentei pagar pelo site da WebPulse e não deu certo. Podemos combinar outra forma?",
                }),
                label: "Combinar pelo WhatsApp",
              },
            }
          : null;

  return (
    <SiteChrome userEmail={user.email} profile={profile}>
      <div className="account-stage">
        <div className="shell relative py-12 md:py-16">
          <AccountHeader
            isAdmin={isAdminUser(user)}
            name={name}
            email={user.email ?? ""}
            company={profile?.company}
            avatarUrl={profile?.avatar_url}
            active="overview"
          />

          {checkoutMessage && <PaymentNotice notice={checkoutMessage} />}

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
                  <QuoteCard key={quote.id} quote={quote} delay={0.2 + i * 0.06} email={email} />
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
                body="Planos WebPulse mensal ou anual para site mais simples ou com banco de dados, pelo Mercado Pago."
                href="/loja"
                cta="Ver Planos WebPulse"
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

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
                        <WhatsAppLink
                          href={orderWhatsappLink({
                            ref: refCode(sub.id),
                            item: `${product?.name ?? "Sistema"} — plano ${sub.plan?.name ?? ""}`.trim(),
                            email,
                            intro:
                              sub.status === "active"
                                ? "Olá! Preciso de ajuda com o meu sistema da WebPulse."
                                : "Olá! Tenho uma assinatura no site da WebPulse e queria tirar uma dúvida sobre o pagamento.",
                          })}
                        >
                          Ajuda no WhatsApp
                        </WhatsAppLink>
                        {sub.status === "active" && <CancelButton subscriptionId={sub.id} />}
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
