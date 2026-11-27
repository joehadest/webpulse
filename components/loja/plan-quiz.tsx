"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { SubscribeButton } from "@/components/loja/subscribe-button";
import { ChromeBar, ChatPresence } from "@/components/ui/chrome";
import {
  PLAN_QUIZ_STEPS,
  recommendPlan,
  type PlanQuizAnswers,
} from "@/lib/plan-quiz";
import { formatBRL, intervalLabel } from "@/lib/catalog-format";
import type { Plan } from "@/lib/database.types";
import { cn } from "@/lib/utils";

const emptyAnswers: PlanQuizAnswers = {
  urgency: "now",
  teamSize: "solo",
  commitment: "unsure",
  budgetStyle: "unsure",
  fit: "unsure",
};

export function PlanQuiz({
  productName,
  plans,
}: {
  productName: string;
  plans: Plan[];
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<PlanQuizAnswers>(emptyAnswers);
  const [answered, setAnswered] = useState<
    Partial<Record<keyof PlanQuizAnswers, boolean>>
  >({});
  const [done, setDone] = useState(false);

  const current = PLAN_QUIZ_STEPS[step];
  const recommendation = useMemo(
    () => (done ? recommendPlan(answers) : null),
    [done, answers],
  );

  const recommendedPlan = recommendation?.saasFit
    ? plans.find((p) => p.interval === recommendation.interval) ?? plans[0]
    : null;

  const otherPlans = recommendedPlan
    ? plans.filter((p) => p.id !== recommendedPlan.id)
    : plans;

  function pick(
    id: keyof PlanQuizAnswers,
    value: PlanQuizAnswers[keyof PlanQuizAnswers],
  ) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    setAnswered((prev) => ({ ...prev, [id]: true }));
    if (step < PLAN_QUIZ_STEPS.length - 1) {
      setTimeout(() => setStep((s) => s + 1), 160);
    } else {
      setTimeout(() => setDone(true), 180);
    }
  }

  const progress = done
    ? 100
    : ((step + (answered[current.id] ? 1 : 0)) / PLAN_QUIZ_STEPS.length) * 100;

  return (
    <div className="space-y-8">
      <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow-lg)]">
        <ChromeBar
          title={`plano · ${productName.toLowerCase()}`}
          right={<ChatPresence />}
        />
        <div className="h-1 w-full bg-white/[0.04]">
          <div
            className="h-full bg-sky-400/80 transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="p-6 md:p-8">
          {!done && current && (
            <div className="space-y-6">
              <p className="mono text-[11px] uppercase tracking-[0.08em] text-sky-300">
                Pergunta {step + 1} de {PLAN_QUIZ_STEPS.length}
              </p>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-1">
                {current.question}
              </h2>
              {current.hint && (
                <p className="text-sm text-[var(--text-3)]">{current.hint}</p>
              )}
              <div className="grid gap-3">
                {current.options.map((opt) => (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => pick(current.id, opt.value)}
                    className={cn(
                      "rounded-[var(--radius-md)] border px-4 py-3.5 text-left text-sm transition",
                      answers[current.id] === opt.value && answered[current.id]
                        ? "border-sky-400/40 bg-sky-400/10 text-1"
                        : "border-[var(--line)] bg-[var(--background)] text-2 hover:border-white/20 hover:text-1",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="inline-flex items-center gap-2 text-sm text-[var(--text-3)] hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Voltar
                </button>
              )}
            </div>
          )}

          {done && recommendation && !recommendation.saasFit && (
            <div className="space-y-6">
              <p className="mono inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.08em] text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                Recomendação
              </p>
              <h2 className="font-display text-2xl font-semibold text-1">
                {recommendation.title}
              </h2>
              <p className="text-[var(--text-2)] leading-relaxed">
                {recommendation.reason}
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href="/#contato" className="btn-primary">
                  Montar orçamento
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setDone(false);
                    setStep(0);
                    setAnswered({});
                    setAnswers(emptyAnswers);
                  }}
                  className="btn-ghost"
                >
                  Refazer perguntas
                </button>
              </div>
            </div>
          )}

          {done && recommendation?.saasFit && recommendedPlan && (
            <div className="space-y-6">
              <p className="mono inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.08em] text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                Plano sugerido pra você
              </p>
              <h2 className="font-display text-2xl font-semibold text-1">
                {recommendation.title}
              </h2>
              <p className="text-[var(--text-2)] leading-relaxed">
                {recommendation.reason}
              </p>

              <div className="rounded-[var(--radius-lg)] border border-sky-400/30 bg-sky-400/5 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <p className="font-display text-xl font-semibold text-1">
                      {recommendedPlan.name}
                    </p>
                    <p className="mt-1 text-sm text-3">
                      Cobrança via Mercado Pago
                    </p>
                  </div>
                  <p className="font-mono text-sky-300">
                    {formatBRL(recommendedPlan.price_cents)}
                    <span className="text-[var(--text-3)]">
                      /{intervalLabel(recommendedPlan.interval)}
                    </span>
                  </p>
                </div>
                <ul className="mt-4 space-y-2 text-sm text-2">
                  {[
                    "Acesso no painel após confirmação",
                    "Cancele quando quiser",
                    "Suporte pela WebPulse",
                  ].map((line) => (
                    <li key={line} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-sky-300" />
                      {line}
                    </li>
                  ))}
                </ul>
                <div className="mt-5">
                  <SubscribeButton
                    planId={recommendedPlan.id}
                    label={`Assinar ${recommendedPlan.name}`}
                  />
                </div>
              </div>

              {otherPlans.length > 0 && (
                <div className="space-y-3">
                  <p className="mono text-[11px] uppercase tracking-[0.08em] text-3">
                    Outros planos
                  </p>
                  {otherPlans.map((plan) => (
                    <div
                      key={plan.id}
                      className="rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--background)] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-display font-semibold text-1">
                            {plan.name}
                          </p>
                          <p className="font-mono text-sm text-sky-300/90">
                            {formatBRL(plan.price_cents)}/
                            {intervalLabel(plan.interval)}
                          </p>
                        </div>
                        <SubscribeButton
                          planId={plan.id}
                          label={`Assinar ${plan.name}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setDone(false);
                  setStep(0);
                  setAnswered({});
                  setAnswers(emptyAnswers);
                }}
                className="text-sm text-[var(--text-3)] hover:text-white"
              >
                ← Refazer questionário
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
