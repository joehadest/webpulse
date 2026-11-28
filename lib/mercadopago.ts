import { MercadoPagoConfig, PreApproval } from "mercadopago";
import type { PlanInterval } from "@/lib/database.types";

function getAccessToken() {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) {
    throw new Error("MERCADOPAGO_ACCESS_TOKEN não configurado");
  }
  return token;
}

export function getMercadoPagoClient() {
  return new MercadoPagoConfig({ accessToken: getAccessToken() });
}

export function siteUrl() {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";
  // O domínio sem www redireciona (307) para www, e o aviso de pagamento do
  // Mercado Pago não segue redirecionamento: usa o endereço final direto.
  return base.replace(
    /^https:\/\/webpulseservicos\.com(?=$|\/)/,
    "https://www.webpulseservicos.com",
  );
}

export async function createSubscriptionCheckout(params: {
  reason: string;
  amount: number;
  interval: PlanInterval;
  payerEmail: string;
  externalReference: string;
  backUrl?: string;
}) {
  const preApproval = new PreApproval(getMercadoPagoClient());

  const result = await preApproval.create({
    body: {
      reason: params.reason,
      external_reference: params.externalReference,
      payer_email: params.payerEmail,
      auto_recurring: {
        // MP só aceita days|months — anual = 12 meses
        frequency: params.interval === "year" ? 12 : 1,
        frequency_type: "months",
        transaction_amount: params.amount,
        currency_id: "BRL",
      },
      back_url:
        params.backUrl || `${siteUrl()}/dashboard?checkout=success`,
      status: "pending",
    },
  });

  return result;
}

/** Pagamento único (setup de landing) via Checkout Preference. */
export async function createPreferenceCheckout(params: {
  title: string;
  amount: number;
  payerEmail: string;
  externalReference: string;
  backUrl?: string;
}) {
  const token = getAccessToken();
  const base = siteUrl();
  const success =
    params.backUrl || `${base}/dashboard?checkout=success&quote=1`;
  const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  const notificationUrl = webhookSecret
    ? `${base}/api/webhooks/mercadopago?secret=${encodeURIComponent(webhookSecret)}`
    : `${base}/api/webhooks/mercadopago`;

  const res = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      items: [
        {
          title: params.title,
          quantity: 1,
          unit_price: params.amount,
          currency_id: "BRL",
        },
      ],
      payer: { email: params.payerEmail },
      external_reference: params.externalReference,
      back_urls: {
        success,
        // mesmos parâmetros (inclusive &ref=) do retorno de sucesso
        failure: success.replace("checkout=success", "checkout=failure"),
        pending: success.replace("checkout=success", "checkout=pending"),
      },
      auto_return: "approved",
      notification_url: notificationUrl,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Mercado Pago preference: ${text}`);
  }

  return (await res.json()) as {
    id?: string;
    init_point?: string;
    sandbox_init_point?: string;
  };
}

export async function getPreApproval(id: string) {
  const preApproval = new PreApproval(getMercadoPagoClient());
  return preApproval.get({ id });
}

export async function cancelPreApproval(id: string) {
  const preApproval = new PreApproval(getMercadoPagoClient());
  return preApproval.update({
    id,
    body: { status: "cancelled" },
  });
}

/** Mapeia status do Mercado Pago para o nosso enum. */
export function mapMpStatus(
  mpStatus: string | undefined,
): "pending" | "active" | "past_due" | "canceled" {
  switch ((mpStatus || "").toLowerCase()) {
    case "authorized":
    case "active":
      return "active";
    case "paused":
      return "past_due";
    case "cancelled":
    case "canceled":
      return "canceled";
    default:
      return "pending";
  }
}
