import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getPreApproval, mapMpStatus } from "@/lib/mercadopago";

/**
 * Webhook Mercado Pago — configure em Suas integrações → Webhooks:
 *   https://SEU_DOMINIO/api/webhooks/mercadopago?secret=SEU_SEGREDO
 * Eventos: subscription_preapproval e payment.
 *
 * Princípios:
 * - O corpo da notificação NUNCA é confiável: só usamos o id para buscar o
 *   estado real na API do Mercado Pago (com o nosso access token).
 * - O valor cobrado é conferido com o preço salvo no banco antes de liberar.
 * - Erro de processamento responde 500 → o Mercado Pago reenvia depois.
 * - Estados nunca "andam para trás" (um orçamento em produção não volta
 *   a "pago" por causa de uma notificação atrasada).
 */

type Admin = ReturnType<typeof createServiceClient>;

type Ref =
  | { kind: "quote"; quoteId: string; part: "setup" | "monthly" | "single" }
  | { kind: "subscription"; subscriptionId: string };

/** external_reference que nós mesmos geramos no checkout. */
function parseRef(ref: string | null | undefined): Ref | null {
  if (!ref) return null;
  if (ref.startsWith("quote:")) {
    const [, quoteId, part] = ref.split(":");
    if (!quoteId) return null;
    return {
      kind: "quote",
      quoteId,
      part: part === "setup" || part === "monthly" ? part : "single",
    };
  }
  return { kind: "subscription", subscriptionId: ref };
}

const toCents = (amount: unknown) =>
  typeof amount === "number" ? Math.round(amount * 100) : NaN;

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/**
 * Autenticação da notificação:
 * - MERCADOPAGO_WEBHOOK_SECRET: segredo na query (?secret=) ou no header
 *   x-webhook-secret, comparado em tempo constante.
 * - MERCADOPAGO_WEBHOOK_SIGNING_SECRET (opcional, recomendado): "assinatura
 *   secreta" do painel de webhooks do MP; valida o header x-signature.
 */
function isAuthorized(request: Request, url: URL) {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (secret) {
    const given =
      url.searchParams.get("secret") ?? request.headers.get("x-webhook-secret") ?? "";
    if (!safeEqual(given, secret)) return false;
  }

  const signingSecret = process.env.MERCADOPAGO_WEBHOOK_SIGNING_SECRET;
  if (signingSecret) {
    const signature = request.headers.get("x-signature") ?? "";
    const requestId = request.headers.get("x-request-id") ?? "";
    const parts = Object.fromEntries(
      signature.split(",").map((kv) => kv.trim().split("=") as [string, string]),
    );
    const dataId = (url.searchParams.get("data.id") ?? "").toLowerCase();
    if (!parts.ts || !parts.v1) return false;
    const manifest = `id:${dataId};request-id:${requestId};ts:${parts.ts};`;
    const expected = createHmac("sha256", signingSecret).update(manifest).digest("hex");
    if (!safeEqual(expected, parts.v1)) return false;
  }

  return true;
}

/* ------------------------------------------------------------------ */
/* Orçamentos                                                           */
/* ------------------------------------------------------------------ */

type QuoteRow = {
  id: string;
  status: string;
  project_type: "landing" | "system";
  setup_cents: number;
  monthly_cents: number;
};

async function loadQuote(admin: Admin, id: string) {
  const { data, error } = await admin
    .from("project_quotes")
    .select("id, status, project_type, setup_cents, monthly_cents")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`quote ${id}: ${error.message}`);
  return data as QuoteRow | null;
}

/** Só sai de rascunho/aguardando para "pago" — nunca rebaixa. */
const canBecomePaid = (status: string) =>
  status === "draft" || status === "awaiting_payment" || status === "canceled";

async function updateQuote(admin: Admin, id: string, fields: Record<string, unknown>) {
  const { error } = await admin.from("project_quotes").update(fields).eq("id", id);
  if (error) throw new Error(`quote update ${id}: ${error.message}`);
}

/* ------------------------------------------------------------------ */
/* Handlers                                                             */
/* ------------------------------------------------------------------ */

async function handlePreapproval(admin: Admin, resourceId: string) {
  const pre = await getPreApproval(resourceId);
  const status = mapMpStatus(pre.status);
  const preId = String(pre.id ?? resourceId);
  const amountCents = toCents(pre.auto_recurring?.transaction_amount);
  const ref = parseRef(pre.external_reference);

  if (ref?.kind === "quote") {
    const quote = await loadQuote(admin, ref.quoteId);
    if (!quote) return;

    if (amountCents !== quote.monthly_cents) {
      console.warn("webhook: valor da mensalidade não confere", ref.quoteId, amountCents);
      return;
    }

    const monthlyStatus =
      status === "active" ? "active" : status === "past_due" ? "paused" : status === "canceled" ? "canceled" : "pending";
    const fields: Record<string, unknown> = {
      mp_preapproval_id: preId,
      monthly_status: monthlyStatus,
    };

    // Sistema (sem taxa de criação): a assinatura autorizada É o pagamento.
    // Landing: a mensalidade é à parte; quem marca "pago" é a taxa (payment).
    if (ref.part === "single" && status === "active" && canBecomePaid(quote.status)) {
      fields.status = "paid";
    }

    await updateQuote(admin, quote.id, fields);
    return;
  }

  const subscriptionId = ref?.kind === "subscription" ? ref.subscriptionId : null;
  const query = admin
    .from("subscriptions")
    .select("id, plan:plans(price_cents)");
  const { data: sub, error } = subscriptionId
    ? await query.eq("id", subscriptionId).maybeSingle()
    : await query.eq("mp_preapproval_id", preId).maybeSingle();
  if (error) throw new Error(`subscription lookup: ${error.message}`);
  if (!sub) return;

  const plan = (sub as { plan?: { price_cents?: number } | null }).plan;
  if (status === "active" && plan?.price_cents && amountCents !== plan.price_cents) {
    console.warn("webhook: valor da assinatura não confere", sub.id, amountCents);
    return;
  }

  const { error: updateError } = await admin
    .from("subscriptions")
    .update({
      status,
      mp_preapproval_id: preId,
      current_period_end: pre.next_payment_date || null,
    })
    .eq("id", sub.id);
  if (updateError) throw new Error(`subscription update: ${updateError.message}`);
}

async function handlePayment(admin: Admin, resourceId: string) {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) throw new Error("MERCADOPAGO_ACCESS_TOKEN ausente");

  const res = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(resourceId)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  // 404: não é um pagamento nosso (ou id de outro tipo de recurso) — ignora.
  if (res.status === 404) return;
  if (!res.ok) throw new Error(`MP payment ${resourceId}: HTTP ${res.status}`);

  const payment = (await res.json()) as {
    id?: number | string;
    status?: string;
    external_reference?: string;
    transaction_amount?: number;
  };

  const ref = parseRef(payment.external_reference);
  if (!ref) return;
  const paymentId = String(payment.id ?? resourceId);
  const amountCents = toCents(payment.transaction_amount);
  const refunded = payment.status === "refunded" || payment.status === "charged_back";

  if (ref.kind === "quote") {
    // Pagamentos avulsos de orçamento só existem para a taxa de criação.
    if (ref.part !== "setup") return;
    const quote = await loadQuote(admin, ref.quoteId);
    if (!quote) return;

    if (payment.status === "approved") {
      if (amountCents !== quote.setup_cents) {
        console.warn("webhook: valor da taxa não confere", quote.id, amountCents);
        return;
      }
      const fields: Record<string, unknown> = {
        mp_payment_id: paymentId,
        setup_paid_at: new Date().toISOString(),
      };
      if (canBecomePaid(quote.status)) fields.status = "paid";
      await updateQuote(admin, quote.id, fields);
    } else if (refunded) {
      if (quote.status === "done") {
        console.warn("webhook: estorno em projeto entregue — revisar manualmente", quote.id);
        return;
      }
      await updateQuote(admin, quote.id, { status: "refunded", mp_payment_id: paymentId });
    }
    return;
  }

  // Cobrança recorrente de uma assinatura da loja
  if (payment.status !== "approved") return;
  const { data: sub, error } = await admin
    .from("subscriptions")
    .select("id, status, plan:plans(price_cents)")
    .eq("id", ref.subscriptionId)
    .maybeSingle();
  if (error) throw new Error(`subscription lookup: ${error.message}`);
  if (!sub) return;

  const plan = (sub as { plan?: { price_cents?: number } | null }).plan;
  if (plan?.price_cents && amountCents !== plan.price_cents) {
    console.warn("webhook: valor da cobrança não confere", sub.id, amountCents);
    return;
  }
  if (sub.status === "canceled") return;

  const { error: updateError } = await admin
    .from("subscriptions")
    .update({ status: "active", mp_payment_id: paymentId })
    .eq("id", sub.id);
  if (updateError) throw new Error(`subscription update: ${updateError.message}`);
}

/* ------------------------------------------------------------------ */

export async function POST(request: Request) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "Service role ausente" }, { status: 503 });
  }

  const url = new URL(request.url);
  if (!isAuthorized(request, url)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: { type?: string; action?: string; topic?: string; data?: { id?: string | number }; id?: string | number };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: true });
  }

  // Webhooks novos mandam {type, data.id}; o formato antigo (IPN) manda
  // ?topic=...&id=... na URL. Aceitamos os dois.
  const type = (
    payload.type ||
    payload.topic ||
    url.searchParams.get("type") ||
    url.searchParams.get("topic") ||
    payload.action ||
    ""
  ).toLowerCase();
  const resourceId = String(
    payload.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? payload.id ?? "",
  );
  if (!resourceId) return NextResponse.json({ ok: true });

  const admin = createServiceClient();

  try {
    if (type.includes("preapproval")) {
      await handlePreapproval(admin, resourceId);
    } else if (type === "payment" || type.startsWith("payment.")) {
      await handlePayment(admin, resourceId);
    }
    // Outros tipos (ex.: subscription_authorized_payment) não mudam estado:
    // a assinatura é sincronizada pelos eventos de preapproval.
  } catch (err) {
    console.error("webhook mercadopago", type, resourceId, err);
    // 500 → o Mercado Pago reenvia a notificação mais tarde.
    return NextResponse.json({ error: "processing_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({ ok: true, service: "mercadopago-webhook" });
}
