/** Questionário que recomenda Plano Mensal vs Anual WebPulse (ou Projeto sob medida). */

export type PlanIntervalPick = "month" | "year";

export type PlanQuizAnswers = {
  urgency: "now" | "test" | "later";
  teamSize: "solo" | "small" | "team";
  commitment: "flex" | "stable" | "unsure";
  budgetStyle: "monthly" | "save" | "unsure";
  fit: "ready" | "custom" | "unsure";
};

export type PlanRecommendation = {
  interval: PlanIntervalPick;
  title: string;
  reason: string;
  /** Se false, encaminha para o orçamento de Projeto sob medida (#contato, valor a combinar). */
  saasFit: boolean;
  score: { month: number; year: number };
};

export const PLAN_QUIZ_STEPS: {
  id: keyof PlanQuizAnswers;
  question: string;
  hint?: string;
  options: { value: PlanQuizAnswers[keyof PlanQuizAnswers]; label: string }[];
}[] = [
  {
    id: "fit",
    question: "O que você precisa agora?",
    hint: "Assim indicamos entre os Planos WebPulse (mensal/anual) e o Projeto sob medida.",
    options: [
      {
        value: "ready",
        label: "Site mais simples ou com banco de dados (Planos WebPulse)",
      },
      {
        value: "custom",
        label: "Projeto sob medida (animações 3D, landing page exclusiva e mais)",
      },
      { value: "unsure", label: "Ainda estou comparando" },
    ],
  },
  {
    id: "urgency",
    question: "Quando você quer começar a usar?",
    options: [
      { value: "now", label: "Assim que possível" },
      { value: "test", label: "Quero testar com calma" },
      { value: "later", label: "Só estou pesquisando" },
    ],
  },
  {
    id: "teamSize",
    question: "Quem vai usar ou administrar no dia a dia?",
    options: [
      { value: "solo", label: "Só eu" },
      { value: "small", label: "Eu e poucas pessoas" },
      { value: "team", label: "Uma equipe maior" },
    ],
  },
  {
    id: "commitment",
    question: "Como você enxerga esse uso?",
    options: [
      { value: "flex", label: "Quero flexibilidade para cancelar" },
      { value: "stable", label: "Vou usar por bastante tempo" },
      { value: "unsure", label: "Ainda não sei" },
    ],
  },
  {
    id: "budgetStyle",
    question: "O que pesa mais no pagamento?",
    options: [
      { value: "monthly", label: "Parcela mensal menor" },
      { value: "save", label: "Economizar no ano" },
      { value: "unsure", label: "Tanto faz, quero o melhor custo-benefício" },
    ],
  },
];

export function recommendPlan(answers: PlanQuizAnswers): PlanRecommendation {
  if (answers.fit === "custom") {
    return {
      interval: "month",
      title: "Projeto sob medida",
      reason:
        "Para sites com animações 3D, landing pages exclusivas e projetos personalizados, o valor é a combinar conforme o escopo. Envie sua ideia pelo orçamento para alinharmos prazo e investimento.",
      saasFit: false,
      score: { month: 0, year: 0 },
    };
  }

  let month = 0;
  let year = 0;

  if (answers.urgency === "test" || answers.urgency === "later") month += 3;
  if (answers.urgency === "now") year += 1;

  if (answers.teamSize === "solo") month += 2;
  if (answers.teamSize === "team") year += 2;
  if (answers.teamSize === "small") {
    month += 1;
    year += 1;
  }

  if (answers.commitment === "flex") month += 4;
  if (answers.commitment === "stable") year += 4;
  if (answers.commitment === "unsure") month += 1;

  if (answers.budgetStyle === "monthly") month += 3;
  if (answers.budgetStyle === "save") year += 4;
  if (answers.budgetStyle === "unsure") year += 2;

  const interval: PlanIntervalPick = year > month ? "year" : "month";

  if (interval === "year") {
    return {
      interval,
      title: "Plano Anual WebPulse",
      reason:
        "Ideal para site mais simples ou com banco de dados com foco em economia — o anual equivale a 10 mensalidades.",
      saasFit: true,
      score: { month, year },
    };
  }

  return {
    interval,
    title: "Plano Mensal WebPulse",
    reason:
      "Flexibilidade e um começo leve para site mais simples ou com banco de dados, sem compromisso longo.",
    saasFit: true,
    score: { month, year },
  };
}

export const PLAN_QUIZ_KEY = "webpulse_plan_quiz";
