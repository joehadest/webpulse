/** Motor de diagnóstico e preço — sem dependências de servidor. */

import { briefingEntries, type Briefing } from "@/lib/briefing";

export const MONTHLY_CENTS = 12_000; // R$ 120/mês
export const YEARLY_CENTS = 120_000; // R$ 1.200/ano (sistema)
export const SITE_UPFRONT_CENTS = 120_000; // R$ 1.200 à vista (site)
export const FREE_MAINTENANCE_MONTHS = 6; // incluídos no site à vista
export const MAINTENANCE_CENTS = 12_000; // R$ 120 por manutenção avulsa
export const DELIVERY_WEEKS = 2;

export type ProjectType = "landing" | "system" | "saas_ready";

export type QuoteStatus =
  | "draft"
  | "awaiting_payment"
  | "paid"
  | "in_progress"
  | "done";

export type DiagnosisAnswers = {
  needsLogin: "yes" | "no" | "unsure";
  needsDatabase: "yes" | "no" | "unsure";
  needsPayments: "yes" | "no" | "unsure";
  contentStyle: "static" | "daily" | "unsure";
  preference: "custom" | "ready" | "unsure";
};

export type BriefAnswers = {
  name: string;
  whatsapp: string;
  email: string;
  businessGoal: string;
  audience: string;
  pagesOrModules: string;
  references: string;
  contentReady: "yes" | "partial" | "no";
  integrations: string[];
  notes: string;
  projectType: Exclude<ProjectType, "saas_ready">;
  /** Plano de pagamento escolhido no orçamento. */
  billing?: BillingPlan;
  /** Respostas do briefing guiado (lib/briefing.ts). */
  briefing?: Briefing;
};

/**
 * Preenche os campos antigos (objetivo, público, páginas…) a partir do
 * briefing guiado — o painel e pedidos antigos continuam lendo esses campos.
 */
export function withLegacyFields(brief: BriefAnswers): BriefAnswers {
  const b = brief.briefing ?? {};
  return {
    ...brief,
    businessGoal: b.business ?? brief.businessGoal ?? "",
    audience: b.audience ?? b.users ?? brief.audience ?? "",
    pagesOrModules: b.sections ?? b.features ?? brief.pagesOrModules ?? "",
    references: b.references ?? brief.references ?? "",
    notes: b.notes ?? brief.notes ?? "",
  };
}

/** Como o cliente escolheu pagar. */
export type BillingPlan = "monthly" | "annual";

export type Pricing = {
  projectType: Exclude<ProjectType, "saas_ready">;
  billing: BillingPlan;
  /** Pagamento único (site à vista). */
  setupCents: number;
  /** Valor recorrente: por mês, ou por ano no sistema anual. */
  monthlyCents: number;
  label: string;
  summary: string;
};

export const DIAGNOSIS_STEPS: {
  id: keyof DiagnosisAnswers;
  question: string;
  hint?: string;
  options: { value: DiagnosisAnswers[keyof DiagnosisAnswers]; label: string }[];
}[] = [
  {
    id: "needsLogin",
    question: "Seus clientes ou equipe vão precisar fazer login?",
    hint: "Cadastro, área logada, painel interno…",
    options: [
      { value: "yes", label: "Sim, com login" },
      { value: "no", label: "Não, só páginas públicas" },
      { value: "unsure", label: "Ainda não sei" },
    ],
  },
  {
    id: "needsDatabase",
    question: "Precisa guardar pedidos, estoque, histórico ou dados no dia a dia?",
    hint: "Tudo que “lembra” informação costuma precisar de banco.",
    options: [
      { value: "yes", label: "Sim, precisa guardar dados" },
      { value: "no", label: "Não, conteúdo quase fixo" },
      { value: "unsure", label: "Ainda não sei" },
    ],
  },
  {
    id: "needsPayments",
    question: "O sistema vai receber pagamento online (Pix, cartão, etc.)?",
    options: [
      { value: "yes", label: "Sim" },
      { value: "no", label: "Não" },
      { value: "unsure", label: "Talvez depois" },
    ],
  },
  {
    id: "contentStyle",
    question: "O uso principal é…",
    options: [
      {
        value: "static",
        label: "Apresentar o negócio (site / landing)",
      },
      {
        value: "daily",
        label: "Operar o dia a dia (pedidos, gestão, delivery)",
      },
      { value: "unsure", label: "Um pouco dos dois" },
    ],
  },
  {
    id: "preference",
    question: "Como você prefere começar?",
    options: [
      { value: "custom", label: "Projeto feito do zero pra mim" },
      { value: "ready", label: "Algo pronto pra assinar agora" },
      { value: "unsure", label: "Quero a melhor opção pro meu caso" },
    ],
  },
];

export const INTEGRATION_OPTIONS = [
  "WhatsApp",
  "Mercado Pago",
  "Delivery / pedidos",
  "Painel admin",
  "Catálogo de produtos",
  "Outro",
] as const;

export function diagnose(answers: DiagnosisAnswers): {
  type: ProjectType;
  title: string;
  description: string;
  next: "brief" | "loja";
} {
  const systemScore =
    (answers.needsLogin === "yes" ? 2 : 0) +
    (answers.needsDatabase === "yes" ? 3 : 0) +
    (answers.needsPayments === "yes" ? 2 : 0) +
    (answers.contentStyle === "daily" ? 3 : 0);

  const landingScore =
    (answers.needsLogin === "no" ? 2 : 0) +
    (answers.needsDatabase === "no" ? 3 : 0) +
    (answers.needsPayments === "no" ? 1 : 0) +
    (answers.contentStyle === "static" ? 3 : 0);

  if (
    answers.preference === "ready" &&
    (answers.needsDatabase === "yes" ||
      answers.contentStyle === "daily" ||
      answers.needsLogin === "yes")
  ) {
    return {
      type: "saas_ready",
      title: "Sistema pronto — Gestão Pro",
      description:
        "Pelo que você descreveu, um sistema pronto para assinar encaixa bem: painel, usuários e dados em tempo real, sem esperar o projeto sob medida.",
      next: "loja",
    };
  }

  if (systemScore >= landingScore && systemScore >= 4) {
    return {
      type: "system",
      title: "Sistema com banco de dados",
      description:
        "Seu caso pede operação contínua — pedidos, histórico ou login. Você escolhe assinatura mensal ou anual, e o projeto é construído sob medida em até 2 semanas após o pagamento.",
      next: "brief",
    };
  }

  return {
    type: "landing",
    title: "Landing / site institucional",
    description:
      "Seu foco é presença online com conteúdo estável. Você escolhe: mensalidade, ou pagamento único com 6 meses de manutenção grátis.",
    next: "brief",
  };
}

export function priceFor(
  projectType: Exclude<ProjectType, "saas_ready">,
  billing: BillingPlan = "monthly",
): Pricing {
  const label = projectType === "landing" ? "Landing / site" : "Sistema com banco";
  const base = { projectType, billing, label };

  if (billing === "monthly") {
    return { ...base, setupCents: 0, monthlyCents: MONTHLY_CENTS, summary: "Assinatura mensal" };
  }
  if (projectType === "landing") {
    return {
      ...base,
      setupCents: SITE_UPFRONT_CENTS,
      monthlyCents: 0,
      summary: `Pagamento único com ${FREE_MAINTENANCE_MONTHS} meses de manutenção grátis`,
    };
  }
  return { ...base, setupCents: 0, monthlyCents: YEARLY_CENTS, summary: "Assinatura anual" };
}

/** Plano de um pedido salvo no banco. */
export function billingOf(quote: { setup_cents: number; answers?: unknown }): BillingPlan {
  const billing = (quote.answers as { billing?: string } | null | undefined)?.billing;
  if (billing === "annual" || billing === "monthly") return billing;
  return quote.setup_cents > 0 ? "annual" : "monthly";
}

/** "R$ 120,00/mês", "R$ 1.200,00/ano" ou "R$ 1.200,00 à vista". */
export function priceText(price: { setupCents: number; monthlyCents: number; billing: BillingPlan }) {
  if (price.setupCents > 0) return `${formatBRLFromCents(price.setupCents)} à vista`;
  return `${formatBRLFromCents(price.monthlyCents)}/${price.billing === "annual" ? "ano" : "mês"}`;
}

export function quotePriceText(quote: { setup_cents: number; monthly_cents: number; answers?: unknown }) {
  return priceText({
    setupCents: quote.setup_cents,
    monthlyCents: quote.monthly_cents,
    billing: billingOf(quote),
  });
}

export function maintenanceActive(until: Date, now = Date.now()) {
  return until.getTime() > now;
}

/** Fim da manutenção grátis (6 meses após o pagamento à vista). */
export function freeMaintenanceUntil(paidAt: string) {
  const date = new Date(paidAt);
  const day = date.getDate();
  date.setMonth(date.getMonth() + FREE_MAINTENANCE_MONTHS);
  // 31/08 + 6 meses cairia em março: recua para o último dia de fevereiro.
  if (date.getDate() !== day) date.setDate(0);
  return date;
}

export function formatBRLFromCents(cents: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function composeQuoteWhatsApp(params: {
  brief: BriefAnswers;
  pricing: Pricing;
  diagnosisTitle?: string;
}) {
  const { brief, pricing, diagnosisTitle } = params;
  const entries = briefingEntries(brief.projectType, brief.briefing);
  const lines = [
    "Olá! Enviei um orçamento pelo site da WebPulse.",
    "",
    `Nome: ${brief.name}`,
    `WhatsApp: ${brief.whatsapp}`,
    brief.email ? `E-mail: ${brief.email}` : null,
    diagnosisTitle ? `Enquadramento: ${diagnosisTitle}` : null,
    `Tipo: ${pricing.label}`,
    `Plano: ${priceText(pricing)} (${pricing.summary})`,
    "",
    ...(entries.length
      ? entries.map((e) => `*${e.question}*\n${e.answer}\n`)
      : [
          `Objetivo: ${brief.businessGoal}`,
          `Público: ${brief.audience}`,
          `Páginas/módulos: ${brief.pagesOrModules}`,
          brief.references ? `Referências: ${brief.references}` : null,
          brief.notes ? `Observações: ${brief.notes}` : null,
        ]),
    "",
    `Prazo combinado: até ${DELIVERY_WEEKS} semanas após o pagamento.`,
  ].filter((line) => line !== null);

  return lines.join("\n");
}

export const QUOTE_DRAFT_KEY = "webpulse_quote_draft";
