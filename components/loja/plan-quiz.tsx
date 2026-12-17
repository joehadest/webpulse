"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { SubscribeButton } from "./subscribe-button";
import {
  PLAN_QUIZ_STEPS,
  recommendPlan,
  type PlanQuizAnswers,
} from "@/lib/plan-quiz";
import { formatBRL, intervalLabel } from "@/lib/catalog-format";
import type { Plan } from "@/lib/database.types";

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
  loggedIn,
  initialPlan,
}: {
  productName: string;
  plans: Plan[];
  loggedIn: boolean;
  initialPlan?: string;
}) {
  const [resuming, setResuming] = useState(!!initialPlan);
  const [step, setStep] = useState(initialPlan ? PLAN_QUIZ_STEPS.length : 0);
  const [answers, setAnswers] = useState(emptyAnswers);
  const [choice, setChoice] = useState(initialPlan);
  const previousStep = useRef(step);
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    const heading = content.current?.querySelector("h2");
    if (!heading) return;
    heading.focus({ preventScroll: true });
    if (heading.getBoundingClientRect().top < 96) {
      content.current?.scrollIntoView({ block: "start" });
    }
  }, [step]);
  const path = usePathname();
  const current = PLAN_QUIZ_STEPS[step];
  const result = current ? null : recommendPlan(answers);
  const suggested =
    plans.find((p) => p.interval === result?.interval) ?? plans[0];
  const plan = plans.find((p) => p.id === choice) ?? suggested;
  const returnTo =
    path + "?plano=" + encodeURIComponent(plan?.id ?? "") + "#assinatura";
  function reset() {
    setResuming(false);
    setStep(0);
    setChoice(undefined);
    setAnswers(emptyAnswers);
  }
  return (
    <section
      id="assinatura"
      className="plan-quiz"
      aria-label={`Plano de assinatura de ${productName}`}
    >
      <div className="quiz-progress" aria-hidden>
        <span style={{ width: `${(100 * step) / PLAN_QUIZ_STEPS.length}%` }} />
      </div>
      <div className="plan-step" key={step} ref={content}>
        {!plan ? (
          <p>Nenhum plano disponível no momento.</p>
        ) : current ? (
          <>
            <p className="section-label">
              Pergunta {step + 1} de {PLAN_QUIZ_STEPS.length}
            </p>
            <h2 tabIndex={-1}>{current.question}</h2>
            {current.hint && <p>{current.hint}</p>}
            <div className="quiz-answers">
              {current.options.map((o) => (
                <button
                  type="button"
                  key={o.value}
                  onClick={() => {
                    setAnswers((prev) => ({ ...prev, [current.id]: o.value }));
                    setStep(step + 1);
                  }}
                >
                  {o.label}
                  <ArrowRight size={18} />
                </button>
              ))}
            </div>
            {step > 0 && (
              <button
                type="button"
                className="quiz-back"
                onClick={() => setStep(step - 1)}
              >
                <ArrowLeft size={16} /> Voltar
              </button>
            )}
          </>
        ) : result?.saasFit ? (
          <>
            <p className="section-label">
              {resuming
                ? "Revisar assinatura"
                : `Recomendação · ${suggested.name}`}
            </p>
            <h2 tabIndex={-1}>Escolha como pagar.</h2>
            {!resuming && <p>{result.reason}</p>}
            <fieldset className="plan-options">
              <legend className="sr-only">Período de cobrança</legend>
              {plans.map((p) => (
                <label key={p.id}>
                  <input
                    type="radio"
                    name="period"
                    checked={p.id === plan.id}
                    onChange={() => setChoice(p.id)}
                  />
                  <span>{p.name}</span>
                  <strong>
                    {formatBRL(p.price_cents)} / {intervalLabel(p.interval)}
                  </strong>
                </label>
              ))}
            </fieldset>
            <p className="plan-instructions">
              <LockKeyhole size={17} />{" "}
              {loggedIn
                ? "Você confirma o pagamento no Mercado Pago."
                : "Entre ou crie sua conta para continuar. O pagamento será feito no Mercado Pago."}
            </p>
            {loggedIn ? (
              <SubscribeButton
                key={plan.id}
                planId={plan.id}
                returnTo={returnTo}
                label="Continuar para o Mercado Pago"
              />
            ) : (
              <Link
                href={`/login?next=${encodeURIComponent(returnTo)}`}
                className="btn-primary w-full"
              >
                Entrar para assinar <ArrowRight size={17} />
              </Link>
            )}
            <p className="plan-note">
              Acesso pelo painel após a confirmação. A assinatura inclui suporte
              e você pode cancelar a renovação pelo painel.
            </p>
          </>
        ) : (
          <>
            <p className="section-label">Recomendação · Valor a combinar</p>
            <h2 tabIndex={-1}>{result?.title}</h2>
            <p>{result?.reason}</p>
            <Link href="/#contato" className="btn-primary w-full">
              Solicitar orçamento sob medida <ArrowRight size={18} />
            </Link>
          </>
        )}
      </div>
      {!current && (
        <button className="quiz-back" onClick={reset}>
          <ArrowLeft size={16} /> Refazer perguntas
        </button>
      )}
    </section>
  );
}
