/** Motor de diagnóstico e preço — sem dependências de servidor. */

import { briefingEntries, type Briefing } from "@/lib/briefing";

export const MONTHLY_CENTS = 12_000; // R$ 120/mês (Planos WebPulse)
export const YEARLY_CENTS = 120_000; // R$ 1.200/ano (Planos WebPulse)
/** Constantes legadas mantidas para leitura de pedidos antigos à vista no painel/admin. */
export const FREE_MAINTENANCE_MONTHS = 6;
export const MAINTENANCE_CENTS = 12_000;
export const DELIVERY_WEEKS = 2;

export type ProjectType = "landing" | "system" | "custom";
export type PlanProjectType = Exclude<ProjectType, "custom">;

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
  contentStyle: "static" | "daily" | "custom_3d" | "unsure";
  preference: "plan" | "custom" | "unsure";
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
  projectType: ProjectType;
  /** Plano de pagamento escolhido nos Planos WebPulse (mensal ou anual). */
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
    pagesOrModules:
      b.sections ?? b.features ?? b.format ?? brief.pagesOrModules ?? "",
    references: b.references ?? brief.references ?? "",
    notes: b.notes ?? brief.notes ?? "",
  };
}

/** Como o cliente escolheu pagar nos Planos WebPulse. */
export type BillingPlan = "monthly" | "annual";

export type Pricing = {
  projectType: ProjectType;
  billing: BillingPlan | "custom";
  /** Pagamento único (usado apenas por pedidos antigos à vista). */
  setupCents: number;
  /** Valor recorrente: por mês ou por ano nos Planos WebPulse; 0 no sob medida. */
  monthlyCents: number;
  /** True para Projeto sob medida (valor a combinar). */
  custom?: boolean;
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
    question:
      "Precisa guardar pedidos, estoque, histórico ou dados no dia a dia?",
    hint: "Tudo que “lembra” informação costuma precisar de banco de dados.",
    options: [
      { value: "yes", label: "Sim, precisa de banco de dados" },
      { value: "no", label: "Não, site mais simples" },
      { value: "unsure", label: "Ainda não sei" },
    ],
  },
  {
    id: "needsPayments",
    question: "O site ou sistema vai receber pagamento online (Pix, cartão, etc.)?",
    options: [
      { value: "yes", label: "Sim" },
      { value: "no", label: "Não" },
      { value: "unsure", label: "Talvez depois" },
    ],
  },
  {
    id: "contentStyle",
    question: "O que descreve melhor o projeto que você quer?",
    options: [
      {
        value: "static",
        label: "Site mais simples (apresentação e contato)",
      },
      {
        value: "daily",
        label: "Site ou sistema com banco de dados (pedidos, gestão, loja)",
      },
      {
        value: "custom_3d",
        label: "Projeto sob medida (animações 3D, landing page exclusiva e mais)",
      },
    ],
  },
  {
    id: "preference",
    question: "Qual formato faz mais sentido para você?",
    options: [
      { value: "plan", label: "Planos WebPulse (mensal ou anual)" },
      { value: "custom", label: "Projeto sob medida (valor a combinar)" },
      { value: "unsure", label: "Quero a melhor recomendação pro meu caso" },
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
  next: "brief";
} {
  if (answers.preference === "custom" || answers.contentStyle === "custom_3d") {
    return {
      type: "custom",
      title: "Projeto sob medida",
      description:
        "Para sites com animações 3D, landing pages exclusivas ou projetos especiais, o valor é a combinar conforme o escopo. Preencha o briefing e alinhamos investimento e prazo pelo WhatsApp.",
      next: "brief",
    };
  }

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
    answers.contentStyle === "daily" ||
    (systemScore >= landingScore && systemScore >= 4)
  ) {
    return {
      type: "system",
      title: "Planos WebPulse — Com banco de dados",
      description:
        "Seu projeto precisa de banco de dados, login ou operação contínua. Entra nos Planos WebPulse (mensal ou anual), sem taxa de entrada — ou você também pode testar os modelos prontos na loja.",
      next: "brief",
    };
  }

  return {
    type: "landing",
    title: "Planos WebPulse — Site simples",
    description:
      "Ideal para apresentar seu negócio de forma profissional e rápida. Entra nos Planos WebPulse com assinatura mensal ou anual, sem taxa de entrada.",
    next: "brief",
  };
}

export function priceFor(
  projectType: ProjectType,
  billing: BillingPlan = "monthly",
): Pricing {
  if (projectType === "custom") {
    return {
      projectType: "custom",
      billing: "custom",
      setupCents: 0,
      monthlyCents: 0,
      custom: true,
      label: "Projeto sob medida",
      summary: "Valor a combinar conforme o escopo",
    };
  }

  const label =
    projectType === "landing"
      ? "Planos WebPulse · Site simples"
      : "Planos WebPulse · Com banco de dados";
  const base = { projectType, billing, label };

  if (billing === "annual") {
    return {
      ...base,
      setupCents: 0,
      monthlyCents: YEARLY_CENTS,
      summary: "Assinatura anual",
    };
  }

  return {
    ...base,
    setupCents: 0,
    monthlyCents: MONTHLY_CENTS,
    summary: "Assinatura mensal",
  };
}

/** Plano de um pedido salvo no banco. */
export function billingOf(quote: {
  setup_cents: number;
  answers?: unknown;
}): BillingPlan {
  const billing = (quote.answers as { billing?: string } | null | undefined)
    ?.billing;
  if (billing === "annual" || billing === "monthly") return billing;
  return quote.setup_cents > 0 ? "annual" : "monthly";
}

/** "R$ 120,00/mês", "R$ 1.200,00/ano", "R$ 1.200,00 à vista" (legado) ou "A combinar". */
export function priceText(price: {
  setupCents: number;
  monthlyCents: number;
  billing: BillingPlan | "custom";
  custom?: boolean;
}) {
  if (
    price.custom ||
    price.billing === "custom" ||
    (price.setupCents === 0 && price.monthlyCents === 0)
  ) {
    return "A combinar";
  }
  if (price.setupCents > 0) return `${formatBRLFromCents(price.setupCents)} à vista`;
  return `${formatBRLFromCents(price.monthlyCents)}/${price.billing === "annual" ? "ano" : "mês"}`;
}

export function quotePriceText(quote: {
  setup_cents: number;
  monthly_cents: number;
  answers?: unknown;
}) {
  return priceText({
    setupCents: quote.setup_cents,
    monthlyCents: quote.monthly_cents,
    billing: billingOf(quote),
  });
}

export function maintenanceActive(until: Date, now = Date.now()) {
  return until.getTime() > now;
}

/** Fim da manutenção grátis (legado — pedidos antigos à vista). */
export function freeMaintenanceUntil(paidAt: string) {
  const date = new Date(paidAt);
  const day = date.getDate();
  date.setMonth(date.getMonth() + FREE_MAINTENANCE_MONTHS);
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
  const isCustom = Boolean(pricing.custom || brief.projectType === "custom");
  const lines = [
    "Olá! Enviei um orçamento pelo site da WebPulse.",
    "",
    `Nome: ${brief.name}`,
    `WhatsApp: ${brief.whatsapp}`,
    brief.email ? `E-mail: ${brief.email}` : null,
    diagnosisTitle ? `Enquadramento: ${diagnosisTitle}` : null,
    `Tipo: ${pricing.label}`,
    isCustom
      ? `Valor: A combinar (${pricing.summary})`
      : `Plano: ${priceText(pricing)} (${pricing.summary})`,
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
    isCustom
      ? "Quero alinhar valor e prazo para esse projeto sob medida."
      : `Prazo combinado: até ${DELIVERY_WEEKS} semanas após o pagamento.`,
  ].filter((line) => line !== null);

  return lines.join("\n");
}

export const QUOTE_DRAFT_KEY = "webpulse_quote_draft";
