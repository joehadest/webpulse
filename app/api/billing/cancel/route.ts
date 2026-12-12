import { NextResponse } from "next/server";
import { cancelPreApproval } from "@/lib/mercadopago";
import { isSupabaseConfigured } from "@/lib/catalog-fallback";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import type { Subscription } from "@/lib/database.types";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase não configurado" },
      { status: 503 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  let subscriptionId: string | undefined;
  try {
    const body = (await request.json()) as { subscriptionId?: string };
    subscriptionId = body.subscriptionId;
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (!subscriptionId) {
    return NextResponse.json(
      { error: "subscriptionId obrigatório" },
      { status: 400 },
    );
  }

  const { data: subRow, error } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("id", subscriptionId)
    .eq("user_id", user.id)
    .maybeSingle();

  const sub = subRow as Subscription | null;

  if (error || !sub) {
    return NextResponse.json(
      { error: "Assinatura não encontrada" },
      { status: 404 },
    );
  }

  if (sub.status === "canceled") {
    return NextResponse.json({ ok: true, status: "canceled" });
  }

  if (sub.mp_preapproval_id && process.env.MERCADOPAGO_ACCESS_TOKEN) {
    try {
      await cancelPreApproval(sub.mp_preapproval_id);
    } catch (err) {
      console.error("cancel mp", err);
      return NextResponse.json(
        { error: "Mercado Pago não cancelou a assinatura." },
        { status: 502 },
      );
    }
  }

  const admin = createServiceClient();
  await admin
    .from("subscriptions")
    .update({ status: "canceled" })
    .eq("id", sub.id)
    .eq("user_id", user.id);

  return NextResponse.json({ ok: true, status: "canceled" });
}
