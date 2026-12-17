import { NextResponse } from "next/server";
import { isPrimaryPlanSlug, isSupabaseConfigured } from "@/lib/catalog-fallback";
import {
  createSubscriptionCheckout,
  siteUrl,
} from "@/lib/mercadopago";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import type { Plan, Product, Subscription } from "@/lib/database.types";

type PlanWithProduct = Plan & { product: Product };

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Supabase ainda não configurado. Defina as variáveis de ambiente.",
      },
      { status: 503 },
    );
  }

  if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
    return NextResponse.json(
      { error: "Mercado Pago não configurado (MERCADOPAGO_ACCESS_TOKEN)." },
      { status: 503 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return NextResponse.json(
      { error: "Faça login para assinar.", loginRequired: true },
      { status: 401 },
    );
  }

  let planId: string | undefined;
  try {
    const body = (await request.json()) as { planId?: string };
    planId = body.planId;
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (!planId) {
    return NextResponse.json({ error: "planId obrigatório" }, { status: 400 });
  }

  const { data: planRow, error: planError } = await supabase
    .from("plans")
    .select("*, product:products(*)")
    .eq("id", planId)
    .eq("active", true)
    .maybeSingle();

  const plan = planRow as PlanWithProduct | null;

  if (planError || !plan) {
    return NextResponse.json(
      { error: "Plano não encontrado" },
      { status: 404 },
    );
  }

  if (!plan.product?.active) {
    return NextResponse.json(
      { error: "Produto indisponível" },
      { status: 404 },
    );
  }

  // Pode haver mais de uma linha (ex.: uma pendente antiga e uma ativa);
  // maybeSingle() daria erro e a checagem de "já ativo" seria pulada.
  const { data: openRows } = await supabase
    .from("subscriptions")
    .select("id, status")
    .eq("user_id", user.id)
    .eq("plan_id", plan.id)
    .in("status", ["pending", "active"])
    .order("created_at", { ascending: false });

  const open = (openRows ?? []) as Pick<Subscription, "id" | "status">[];
  const existing =
    open.find((row) => row.status === "active") ??
    open.find((row) => row.status === "pending") ??
    null;

  if (existing?.status === "active") {
    return NextResponse.json(
      { error: "Você já tem este plano ativo." },
      { status: 409 },
    );
  }

  // Outro plano do MESMO produto já ativo (ex.: tem o mensal e clicou no
  // anual): bloqueia para não cobrar duas vezes pelo mesmo sistema.
  const { data: sameProductRows } = await supabase
    .from("subscriptions")
    .select("id, plan:plans!inner(product_id)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .eq("plan.product_id", plan.product_id)
    .neq("plan_id", plan.id)
    .limit(1);

  if ((sameProductRows ?? []).length > 0) {
    return NextResponse.json(
      {
        error:
          "Você já tem um plano ativo deste sistema. Para trocar de plano, cancele o atual no painel ou fale com a gente no WhatsApp.",
      },
      { status: 409 },
    );
  }

  let subscriptionId = existing?.id;
  // Escritas em assinaturas só pelo servidor (migração 004 tirou o INSERT
  // do usuário: antes dava para criar a própria assinatura já "active").
  const admin = createServiceClient();

  if (!subscriptionId) {
    const { data: createdRow, error: createError } = await admin
      .from("subscriptions")
      .insert({
        user_id: user.id,
        plan_id: plan.id,
        status: "pending",
      })
      .select("id")
      .single();

    const created = createdRow as { id: string } | null;

    if (createError || !created) {
      console.error("checkout insert", createError?.message);
      return NextResponse.json(
        { error: "Não foi possível criar a assinatura." },
        { status: 500 },
      );
    }
    subscriptionId = created.id;
  }

  try {
    const amount = plan.price_cents / 100;
    const productName = isPrimaryPlanSlug(plan.product.slug)
      ? "Planos WebPulse"
      : plan.product.name;
    const mp = await createSubscriptionCheckout({
      reason: `${productName} — ${plan.name}`,
      amount,
      interval: plan.interval,
      payerEmail: user.email,
      externalReference: subscriptionId,
      backUrl: `${siteUrl()}/dashboard?checkout=success&ref=${subscriptionId}`,
    });

    const initPoint =
      (mp as { init_point?: string; sandbox_init_point?: string }).init_point ||
      (mp as { sandbox_init_point?: string }).sandbox_init_point;

    if (!initPoint) {
      console.error("checkout mp sem init_point", mp);
      return NextResponse.json(
        { error: "Mercado Pago não retornou link de pagamento." },
        { status: 502 },
      );
    }

    if (mp.id) {
      await admin
        .from("subscriptions")
        .update({ mp_preapproval_id: String(mp.id) })
        .eq("id", subscriptionId);
    }

    return NextResponse.json({
      initPoint,
      subscriptionId,
    });
  } catch (err) {
    // Detalhe técnico fica no log do servidor; o cliente recebe texto claro.
    console.error("checkout mp", err);
    return NextResponse.json(
      {
        error:
          "O Mercado Pago não respondeu agora. Tente de novo em instantes.",
      },
      { status: 502 },
    );
  }
}
