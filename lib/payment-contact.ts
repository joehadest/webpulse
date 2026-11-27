import { whatsappLink } from "@/lib/site-config";

/**
 * Código curto e legível do pedido (ex.: #A9774BD6). Aparece no painel e
 * na mensagem do WhatsApp — é o que você usa para achar o pedido no
 * Supabase ou no Mercado Pago (external_reference começa com o id).
 */
export function refCode(id: string) {
  return `#${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

function lines(...parts: (string | null | undefined | false)[]) {
  return parts.filter((p): p is string => typeof p === "string").join("\n");
}

/** Mensagem pronta de confirmação de pagamento (cliente → você). */
export function paymentWhatsappLink(params: {
  ref: string;
  item: string;
  amount?: string | null;
  name: string;
  email: string;
  status: "success" | "pending";
}) {
  return whatsappLink(
    lines(
      params.status === "success"
        ? "Olá! Acabei de fazer um pagamento no site da WebPulse."
        : "Olá! Fiz um pagamento no site da WebPulse e ele ficou em análise.",
      "",
      `Pedido: ${params.ref}`,
      `Item: ${params.item}`,
      params.amount ? `Valor: ${params.amount}` : null,
      `Nome: ${params.name}`,
      `E-mail da conta: ${params.email}`,
      "",
      "Segue o comprovante:",
    ),
  );
}

/** Conversa sobre um pedido específico (dúvida, Pix, cancelamento...). */
export function orderWhatsappLink(params: {
  ref: string;
  item: string;
  email: string;
  intro: string;
}) {
  return whatsappLink(
    lines(params.intro, "", `Pedido: ${params.ref}`, `Item: ${params.item}`, `E-mail da conta: ${params.email}`),
  );
}
