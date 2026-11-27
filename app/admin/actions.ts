"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { cancelPreApproval } from "@/lib/mercadopago";
import { createServiceClient } from "@/lib/supabase/server";
import type { ProjectQuoteStatus } from "@/lib/database.types";

const QUOTE_STATUSES: ProjectQuoteStatus[] = [
  "awaiting_payment",
  "paid",
  "in_progress",
  "done",
  "canceled",
  "refunded",
];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function back(params: Record<string, string>) {
  const qs = new URLSearchParams(params).toString();
  redirect(`/admin${qs ? `?${qs}` : ""}`);
}

/** Muda o andamento de um pedido (ex.: Pix recebido → pago; em produção; entregue). */
export async function updateQuoteStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as ProjectQuoteStatus;
  const filter = String(formData.get("filter") ?? "");
  if (!UUID.test(id) || !QUOTE_STATUSES.includes(status)) back({ aviso: "invalido" });

  const admin = createServiceClient();
  const { data: quote } = await admin
    .from("project_quotes")
    .select("id, setup_paid_at, setup_cents")
    .eq("id", id)
    .maybeSingle();
  if (!quote) back({ aviso: "nao-encontrado" });

  const update: Record<string, unknown> = { status };
  // Pagamento recebido por fora (Pix/combinado no WhatsApp): registra a data.
  if (status === "paid" && quote!.setup_cents > 0 && !quote!.setup_paid_at) {
    update.setup_paid_at = new Date().toISOString();
  }

  const { error } = await admin.from("project_quotes").update(update).eq("id", id);
  if (error) {
    console.error("admin quote status", error.message);
    back({ aviso: "erro" });
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  back({ ...(filter ? { status: filter } : {}), ok: "status", pedido: id });
}

/** Cancela a manutenção mensal de um site (no Mercado Pago e aqui). */
export async function cancelQuoteMonthly(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!UUID.test(id)) back({ aviso: "invalido" });

  const admin = createServiceClient();
  const { data: quote } = await admin
    .from("project_quotes")
    .select("id, mp_preapproval_id, monthly_status")
    .eq("id", id)
    .maybeSingle();
  if (!quote) back({ aviso: "nao-encontrado" });

  if (quote!.mp_preapproval_id && quote!.monthly_status !== "canceled") {
    try {
      await cancelPreApproval(quote!.mp_preapproval_id);
    } catch (err) {
      console.error("admin cancel monthly", err);
      back({ aviso: "mp" });
    }
  }

  await admin.from("project_quotes").update({ monthly_status: "canceled" }).eq("id", id);
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  back({ ok: "mensal", pedido: id });
}

/** Cancela a assinatura de um sistema da loja (no Mercado Pago e aqui). */
export async function cancelSubscriptionAdmin(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!UUID.test(id)) back({ aviso: "invalido" });

  const admin = createServiceClient();
  const { data: sub } = await admin
    .from("subscriptions")
    .select("id, status, mp_preapproval_id")
    .eq("id", id)
    .maybeSingle();
  if (!sub) back({ aviso: "nao-encontrado" });

  if (sub!.mp_preapproval_id && sub!.status !== "canceled") {
    try {
      await cancelPreApproval(sub!.mp_preapproval_id);
    } catch (err) {
      console.error("admin cancel sub", err);
      back({ aviso: "mp" });
    }
  }

  await admin.from("subscriptions").update({ status: "canceled" }).eq("id", id);
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  back({ ok: "assinatura" });
}
