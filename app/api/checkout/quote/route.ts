import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/catalog-fallback";
import {
  createPreferenceCheckout,
  createSubscriptionCheckout,
  siteUrl,
} from "@/lib/mercadopago";
import { sanitizeBriefing } from "@/lib/briefing";
import {
  billingOf,
  priceFor,
  withLegacyFields,
  type BriefAnswers,
  type DiagnosisAnswers,
} from "@/lib/quote-engine";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase não configurado." },
      { status: 503 },
    );
  }

  if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
    return NextResponse.json(
      { error: "Mercado Pago não configurado." },
      { status: 503 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return NextResponse.json(
      { error: "Faça login para pagar o orçamento.", loginRequired: true },
      { status: 401 },
    );
  }

  let body: {
    brief?: BriefAnswers;
    diagnosis?: DiagnosisAnswers;
    diagnosisTitle?: string;
    /** Retomar o pagamento de um orçamento já criado (painel). */
    quoteId?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const admin = createServiceClient();
  let brief: BriefAnswers;
  let quoteId: string;

  if (typeof body.quoteId === "string" && body.quoteId) {
    // Retomada pelo painel: só orçamento do próprio usuário, ainda em aberto.
    const { data: existing } = await admin
      .from("project_quotes")
      .select("id, status, project_type, setup_cents, answers")
      .eq("id", body.quoteId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: "Orçamento não encontrado." }, { status: 404 });
    }
    if (existing.status !== "awaiting_payment") {
      return NextResponse.json(
        { error: "Esse orçamento não está aguardando pagamento." },
        { status: 409 },
      );
    }

    brief = {
      ...(existing.answers as BriefAnswers),
      projectType: existing.project_type as BriefAnswers["projectType"],
      billing: billingOf(existing),
    };
    quoteId = existing.id as string;

    // Preço atual do servidor (o webhook confere o valor contra isto).
    const current = priceFor(brief.projectType, brief.billing);
    await admin
      .from("project_quotes")
      .update({ setup_cents: current.setupCents, monthly_cents: current.monthlyCents })
      .eq("id", quoteId);
  } else {
    const incoming = body.brief;
    if (incoming?.projectType === "custom") {
      return NextResponse.json(
        { error: "Projetos sob medida têm valor a combinar pelo WhatsApp." },
        { status: 400 },
      );
    }
    if (
      !incoming?.name?.trim() ||
      !incoming.whatsapp?.trim() ||
      !incoming.businessGoal?.trim() ||
      (incoming.projectType !== "landing" && incoming.projectType !== "system")
    ) {
      return NextResponse.json(
        { error: "Preencha o brief completo antes de pagar." },
        { status: 400 },
      );
    }
    if (incoming.billing !== "monthly" && incoming.billing !== "annual") {
      return NextResponse.json({ error: "Escolha o plano de pagamento." }, { status: 400 });
    }

    // Briefing guiado é obrigatório: as mesmas regras do questionário,
    // conferidas aqui para ninguém pular pergunta chamando a API direto.
    const { briefing, missing } = sanitizeBriefing(incoming.projectType, incoming.briefing);
    if (missing) {
      return NextResponse.json(
        { error: `Responda no briefing: “${missing.question}”` },
        { status: 400 },
      );
    }
    brief = withLegacyFields({
      ...incoming,
      name: incoming.name.trim().slice(0, 120),
      whatsapp: incoming.whatsapp.trim().slice(0, 40),
      email: (incoming.email ?? "").trim().slice(0, 200),
      integrations: [],
      briefing,
    });

    // Preço vem SEMPRE do servidor (priceFor) — nunca do navegador.
    const pricing = priceFor(brief.projectType, brief.billing);
    const fields = {
      diagnosis: body.diagnosis
        ? { answers: body.diagnosis, title: body.diagnosisTitle ?? null }
        : null,
      answers: brief,
      setup_cents: pricing.setupCents,
      monthly_cents: pricing.monthlyCents,
      contact_name: brief.name.trim().slice(0, 120),
      contact_email: (brief.email?.trim() || user.email).slice(0, 200),
      contact_whatsapp: brief.whatsapp.trim().slice(0, 40),
    };

    // Quem desiste no Mercado Pago e tenta de novo reaproveita o mesmo
    // orçamento em aberto (até 24h) — sem acumular "aguardando pagamento".
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: openQuote } = await admin
      .from("project_quotes")
      .select("id")
      .eq("user_id", user.id)
      .eq("project_type", brief.projectType)
      // Mesmo plano: trocar de plano abre outro pedido, assim um link antigo
      // do Mercado Pago continua apontando para o pedido e o valor certos.
      .eq("setup_cents", pricing.setupCents)
      .eq("monthly_cents", pricing.monthlyCents)
      .eq("status", "awaiting_payment")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (openQuote?.id) {
      quoteId = openQuote.id as string;
      const { error: updateError } = await admin
        .from("project_quotes")
        .update(fields)
        .eq("id", quoteId);
      if (updateError) {
        console.error("quote reuse", updateError.message);
        return NextResponse.json(
          { error: "Não foi possível salvar o orçamento." },
          { status: 500 },
        );
      }
    } else {
      const { data: quoteRow, error: insertError } = await admin
        .from("project_quotes")
        .insert({
          ...fields,
          user_id: user.id,
          project_type: brief.projectType,
          status: "awaiting_payment",
        })
        .select("id")
        .single();

      if (insertError || !quoteRow) {
        console.error("quote insert", insertError?.message);
        return NextResponse.json(
          { error: "Não foi possível salvar o orçamento." },
          { status: 500 },
        );
      }
      quoteId = quoteRow.id as string;
    }
  }

  const pricing = priceFor(brief.projectType, brief.billing);
  // &ref= identifica o pedido no retorno: o painel monta a mensagem de
  // confirmação para o WhatsApp com o código certo.
  const backUrl = `${siteUrl()}/dashboard?checkout=success&quote=1&ref=${quoteId}`;

  try {
    // Site à vista: pagamento único, sem cobrança automática depois.
    // Planos mensal e anual: assinatura no Mercado Pago.
    if (pricing.setupCents > 0) {
      const preference = await createPreferenceCheckout({
        title: `WebPulse — ${pricing.label} (inclui 6 meses de manutenção)`,
        amount: pricing.setupCents / 100,
        payerEmail: user.email,
        externalReference: `quote:${quoteId}:setup`,
        backUrl,
      });

      const initPoint = preference.init_point || preference.sandbox_init_point;

      if (!initPoint) {
        return NextResponse.json(
          { error: "Mercado Pago não retornou link de pagamento." },
          { status: 502 },
        );
      }

      return NextResponse.json({ initPoint, quoteId, mode: "payment" });
    }

    const sub = await createSubscriptionCheckout({
      reason: `${pricing.label} (${pricing.summary.toLowerCase()})`,
      amount: pricing.monthlyCents / 100,
      interval: pricing.billing === "annual" ? "year" : "month",
      payerEmail: user.email,
      externalReference: `quote:${quoteId}`,
      backUrl,
    });

    const initPoint =
      (sub as { init_point?: string; sandbox_init_point?: string }).init_point ||
      (sub as { sandbox_init_point?: string }).sandbox_init_point;

    if (!initPoint) {
      return NextResponse.json(
        { error: "Mercado Pago não retornou link de pagamento." },
        { status: 502 },
      );
    }

    if (sub.id) {
      await admin
        .from("project_quotes")
        .update({ mp_preapproval_id: String(sub.id) })
        .eq("id", quoteId);
    }

    return NextResponse.json({
      initPoint,
      quoteId,
      mode: "subscription",
    });
  } catch (err) {
    // Detalhe técnico fica no log do servidor; o cliente recebe texto claro.
    console.error("checkout quote", err);
    return NextResponse.json(
      {
        error:
          "O Mercado Pago não respondeu agora. Tente de novo em instantes.",
      },
      { status: 502 },
    );
  }
}
