"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { ChromeBar, ChatPresence } from "@/components/ui/chrome";
import { WebPulseLogo } from "@/components/ui/webpulse-logo";
import { whatsappLink } from "@/lib/site-config";
import {
  DIAGNOSIS_STEPS,
  DELIVERY_WEEKS,
  INTEGRATION_OPTIONS,
  QUOTE_DRAFT_KEY,
  composeQuoteWhatsApp,
  diagnose,
  formatBRLFromCents,
  priceFor,
  type BriefAnswers,
  type DiagnosisAnswers,
  type ProjectType,
} from "@/lib/quote-engine";
import { cn } from "@/lib/utils";

type Phase = "diagnosis" | "result" | "brief" | "summary";

const emptyDiagnosis: DiagnosisAnswers = {
  needsLogin: "unsure",
  needsDatabase: "unsure",
  needsPayments: "unsure",
  contentStyle: "unsure",
  preference: "unsure",
};

const emptyBrief = (projectType: "landing" | "system"): BriefAnswers => ({
  name: "",
  whatsapp: "",
  email: "",
  businessGoal: "",
  audience: "",
  pagesOrModules: "",
  references: "",
  contentReady: "partial",
  integrations: [],
  notes: "",
  projectType,
});

export function QuoteFunnel() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("diagnosis");
  const [diagStep, setDiagStep] = useState(0);
  const [diagnosis, setDiagnosis] = useState<DiagnosisAnswers>(emptyDiagnosis);
  const [answered, setAnswered] = useState<Partial<Record<keyof DiagnosisAnswers, boolean>>>({});
  const [briefStep, setBriefStep] = useState(0);
  const [brief, setBrief] = useState<BriefAnswers>(emptyBrief("landing"));
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      // localStorage (não sessionStorage): quem confirma o e-mail pelo link
      // abre OUTRA aba — o rascunho precisa sobreviver a isso. Vale 24h.
      const raw = localStorage.getItem(QUOTE_DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as {
        brief?: BriefAnswers;
        diagnosis?: DiagnosisAnswers;
        savedAt?: number;
      };
      if (!draft.savedAt || Date.now() - draft.savedAt > 24 * 60 * 60 * 1000) {
        localStorage.removeItem(QUOTE_DRAFT_KEY);
        return;
      }
      if (draft.diagnosis) {
        setDiagnosis(draft.diagnosis);
        setAnswered(
          Object.fromEntries(
            DIAGNOSIS_STEPS.map((s) => [s.id, true]),
          ) as Partial<Record<keyof DiagnosisAnswers, boolean>>,
        );
      }
      if (draft.brief?.name) {
        setBrief(draft.brief);
        setPhase("summary");
      }
      localStorage.removeItem(QUOTE_DRAFT_KEY);
      requestAnimationFrame(() => {
        document.getElementById("contato")?.scrollIntoView({ behavior: "smooth" });
      });
    } catch {
      /* ignore */
    }
  }, []);

  const diagnosisResult = useMemo(() => {
    const ready = DIAGNOSIS_STEPS.every((s) => answered[s.id]);
    return ready ? diagnose(diagnosis) : null;
  }, [diagnosis, answered]);

  const pricing = useMemo(
    () =>
      brief.projectType === "landing" || brief.projectType === "system"
        ? priceFor(brief.projectType)
        : null,
    [brief.projectType],
  );

  function pickDiagnosis(
    id: keyof DiagnosisAnswers,
    value: DiagnosisAnswers[keyof DiagnosisAnswers],
  ) {
    setDiagnosis((prev) => ({ ...prev, [id]: value }));
    setAnswered((prev) => ({ ...prev, [id]: true }));
    if (diagStep < DIAGNOSIS_STEPS.length - 1) {
      setTimeout(() => setDiagStep((s) => s + 1), 180);
    } else {
      setTimeout(() => setPhase("result"), 220);
    }
  }

  function startBrief(type: Exclude<ProjectType, "saas_ready">) {
    setBrief(emptyBrief(type));
    setBriefStep(0);
    setPhase("brief");
    setError(null);
  }

  async function payOnSite() {
    setError(null);
    setPaying(true);
    try {
      const res = await fetch("/api/checkout/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief,
          diagnosis,
          diagnosisTitle: diagnosisResult?.title,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        loginRequired?: boolean;
        initPoint?: string;
      };

      if (res.status === 401 || data.loginRequired) {
        try {
          localStorage.setItem(
            QUOTE_DRAFT_KEY,
            JSON.stringify({
              brief,
              diagnosis,
              diagnosisTitle: diagnosisResult?.title,
              savedAt: Date.now(),
            }),
          );
        } catch {
          /* ignore */
        }
        router.push(`/login?next=${encodeURIComponent("/?resumeQuote=1")}`);
        return;
      }

      if (!res.ok || !data.initPoint) {
        setError(data.error || "Não foi possível iniciar o pagamento.");
        return;
      }

      window.location.href = data.initPoint;
    } catch {
      setError("Falha de conexão. Tente de novo.");
    } finally {
      setPaying(false);
    }
  }

  const currentDiag = DIAGNOSIS_STEPS[diagStep];
  const progress =
    phase === "diagnosis"
      ? ((diagStep + 1) / DIAGNOSIS_STEPS.length) * 40
      : phase === "result"
        ? 45
        : phase === "brief"
          ? 50 + ((briefStep + 1) / 4) * 40
          : 100;

  return (
    <Section id="contato" aria-label="Orçamento">
      <SectionHeading
        index="06"
        label="Orçamento"
        title="Responda e veja o que faz sentido."
        highlight="Você mesmo monta o caminho."
        subtitle="Dois passos: primeiro entendemos o tipo de projeto; depois você descreve a ideia, vê o valor e pode pagar no site. A entrega fica pronta em até 2 semanas."
      />

      <div className="mt-14 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 md:mt-20">
        <Reveal delay={0.08}>
          <div className="surface overflow-hidden">
            <ChromeBar
              title={
                phase === "diagnosis" || phase === "result"
                  ? "questionário · enquadramento"
                  : "questionário · brief do projeto"
              }
              right={
                <span className="mono text-[10px] uppercase tracking-[0.08em] text-3">
                  {Math.round(progress)}%
                </span>
              }
            />

            <div className="h-1 w-full bg-white/[0.04]">
              <div
                className="h-full bg-sky-400/80 transition-[width] duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="p-6 md:p-8">
              {phase === "diagnosis" && currentDiag && (
                <div className="space-y-6">
                  <p className="mono text-[11px] uppercase tracking-[0.08em] text-sky-300">
                    Pergunta {diagStep + 1} de {DIAGNOSIS_STEPS.length}
                  </p>
                  <h3 className="font-display text-2xl font-semibold tracking-tight text-1">
                    {currentDiag.question}
                  </h3>
                  {currentDiag.hint && (
                    <p className="text-sm text-[var(--text-3)]">{currentDiag.hint}</p>
                  )}
                  <div className="grid gap-3">
                    {currentDiag.options.map((opt) => (
                      <button
                        key={String(opt.value)}
                        type="button"
                        onClick={() => pickDiagnosis(currentDiag.id, opt.value)}
                        className={cn(
                          "rounded-[var(--radius-md)] border px-4 py-3.5 text-left text-sm transition",
                          diagnosis[currentDiag.id] === opt.value && answered[currentDiag.id]
                            ? "border-sky-400/40 bg-sky-400/10 text-1"
                            : "border-[var(--line)] bg-[var(--background)] text-2 hover:border-white/20 hover:text-1",
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {diagStep > 0 && (
                    <button
                      type="button"
                      onClick={() => setDiagStep((s) => s - 1)}
                      className="inline-flex items-center gap-2 text-sm text-[var(--text-3)] hover:text-white"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Voltar
                    </button>
                  )}
                </div>
              )}

              {phase === "result" && diagnosisResult && (
                <div className="space-y-6">
                  <p className="mono text-[11px] uppercase tracking-[0.08em] text-sky-300">
                    Resultado
                  </p>
                  <h3 className="font-display text-2xl font-semibold tracking-tight text-1">
                    {diagnosisResult.title}
                  </h3>
                  <p className="text-[var(--text-2)] leading-relaxed">
                    {diagnosisResult.description}
                  </p>

                  {diagnosisResult.type !== "saas_ready" && (
                    <div className="rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--background)] p-4">
                      <p className="mono text-[11px] uppercase tracking-[0.08em] text-3">
                        Modelo de preço
                      </p>
                      {diagnosisResult.type === "landing" ? (
                        <p className="mt-2 text-1">
                          <span className="font-display text-2xl font-bold">
                            {formatBRLFromCents(priceFor("landing").setupCents)}
                          </span>
                          <span className="text-[var(--text-3)]"> criação</span>
                          {" + "}
                          <span className="text-sky-300">
                            {formatBRLFromCents(priceFor("landing").monthlyCents)}/mês
                          </span>
                        </p>
                      ) : (
                        <p className="mt-2 text-1">
                          <span className="font-display text-2xl font-bold text-sky-300">
                            {formatBRLFromCents(priceFor("system").monthlyCents)}
                          </span>
                          <span className="text-[var(--text-3)]"> /mês</span>
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row">
                    {diagnosisResult.next === "loja" ? (
                      <Link href="/loja/gestao-pro" className="btn-primary">
                        Ver Gestão Pro
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          startBrief(
                            diagnosisResult.type === "system" ? "system" : "landing",
                          )
                        }
                        className="btn-primary"
                      >
                        Descrever minha ideia
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setPhase("diagnosis");
                        setDiagStep(0);
                        setAnswered({});
                        setDiagnosis(emptyDiagnosis);
                      }}
                      className="btn-ghost"
                    >
                      Refazer diagnóstico
                    </button>
                  </div>

                  {diagnosisResult.next === "loja" && (
                    <button
                      type="button"
                      onClick={() => startBrief("system")}
                      className="text-sm text-sky-300 hover:text-sky-200"
                    >
                      Prefiro um sistema sob medida →
                    </button>
                  )}
                </div>
              )}

              {phase === "brief" && (
                <BriefSteps
                  step={briefStep}
                  brief={brief}
                  setBrief={setBrief}
                  onBack={() => {
                    if (briefStep === 0) setPhase("result");
                    else setBriefStep((s) => s - 1);
                  }}
                  onNext={() => {
                    if (briefStep >= 3) setPhase("summary");
                    else setBriefStep((s) => s + 1);
                  }}
                />
              )}

              {phase === "summary" && pricing && (
                <div className="space-y-6">
                  <p className="mono text-[11px] uppercase tracking-[0.08em] text-sky-300">
                    Seu orçamento
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-1">
                    {pricing.label}
                  </h3>
                  <div className="rounded-[var(--radius-md)] border border-sky-400/25 bg-sky-400/5 p-5">
                    {pricing.setupCents > 0 && (
                      <p className="text-1">
                        Criação:{" "}
                        <strong>{formatBRLFromCents(pricing.setupCents)}</strong>
                      </p>
                    )}
                    <p className="mt-1 text-1">
                      Mensalidade:{" "}
                      <strong className="text-sky-300">
                        {formatBRLFromCents(pricing.monthlyCents)}/mês
                      </strong>
                    </p>
                    <p className="mt-4 text-sm text-[var(--text-2)]">
                      O pagamento reserva o projeto. A entrega fica pronta em até{" "}
                      <strong className="text-1">{DELIVERY_WEEKS} semanas</strong> —
                      o site não fica pronto na hora.
                    </p>
                  </div>

                  <ul className="space-y-2 text-sm text-2">
                    {[
                      `${brief.name} · ${brief.whatsapp}`,
                      brief.businessGoal.slice(0, 120) +
                        (brief.businessGoal.length > 120 ? "…" : ""),
                      brief.pagesOrModules.slice(0, 100),
                    ].map((line) => (
                      <li key={line} className="flex gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-300" />
                        {line}
                      </li>
                    ))}
                  </ul>

                  {error && (
                    <p className="rounded-[var(--radius-sm)] border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-100">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      disabled={paying}
                      onClick={() => void payOnSite()}
                      className="btn-primary disabled:opacity-60"
                    >
                      {paying ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Redirecionando…
                        </>
                      ) : (
                        <>
                          Pagar no site
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                    <a
                      href={whatsappLink(
                        composeQuoteWhatsApp({
                          brief,
                          pricing,
                          diagnosisTitle: diagnosisResult?.title,
                        }),
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Enviar no WhatsApp
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPhase("brief");
                      setBriefStep(3);
                    }}
                    className="text-sm text-[var(--text-3)] hover:text-white"
                  >
                    ← Ajustar brief
                  </button>
                </div>
              )}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.14}>
          <QuotePreview
            phase={phase}
            diagStep={diagStep}
            diagnosisResult={diagnosisResult}
            brief={brief}
            pricing={pricing}
          />
        </Reveal>
      </div>
    </Section>
  );
}

function BriefSteps({
  step,
  brief,
  setBrief,
  onBack,
  onNext,
}: {
  step: number;
  brief: BriefAnswers;
  setBrief: React.Dispatch<React.SetStateAction<BriefAnswers>>;
  onBack: () => void;
  onNext: () => void;
}) {
  const canNext =
    step === 0
      ? Boolean(brief.name.trim() && brief.whatsapp.trim())
      : step === 1
        ? Boolean(brief.businessGoal.trim() && brief.audience.trim())
        : step === 2
          ? Boolean(brief.pagesOrModules.trim())
          : true;

  return (
    <div className="space-y-6">
      <p className="mono text-[11px] uppercase tracking-[0.08em] text-sky-300">
        Brief · etapa {step + 1} de 4
      </p>

      {step === 0 && (
        <div className="space-y-4">
          <h3 className="font-display text-xl font-semibold text-1">
            Como falamos com você?
          </h3>
          <Field label="Seu nome">
            <input
              className={fieldClass}
              value={brief.name}
              onChange={(e) => setBrief((b) => ({ ...b, name: e.target.value }))}
              placeholder="Nome"
              autoComplete="name"
            />
          </Field>
          <Field label="WhatsApp">
            <input
              className={fieldClass}
              value={brief.whatsapp}
              onChange={(e) => setBrief((b) => ({ ...b, whatsapp: e.target.value }))}
              placeholder="(84) 99999-9999"
              autoComplete="tel"
            />
          </Field>
          <Field label="E-mail (opcional)">
            <input
              className={fieldClass}
              type="email"
              value={brief.email}
              onChange={(e) => setBrief((b) => ({ ...b, email: e.target.value }))}
              placeholder="voce@email.com"
              autoComplete="email"
            />
          </Field>
          <Field label="Tipo de projeto">
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["landing", "Landing / site"],
                  ["system", "Sistema com banco"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setBrief((b) => ({ ...b, projectType: value }))}
                  className={cn(
                    "rounded-[var(--radius-md)] border px-3 py-2.5 text-sm",
                    brief.projectType === value
                      ? "border-sky-400/40 bg-sky-400/10 text-1"
                      : "border-[var(--line)] text-2",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </Field>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <h3 className="font-display text-xl font-semibold text-1">
            O que você quer alcançar?
          </h3>
          <Field label="Objetivo do negócio">
            <textarea
              className={`${fieldClass} min-h-[100px] resize-y`}
              value={brief.businessGoal}
              onChange={(e) =>
                setBrief((b) => ({ ...b, businessGoal: e.target.value }))
              }
              placeholder="Ex.: receber pedidos de delivery pelo site…"
            />
          </Field>
          <Field label="Para quem é?">
            <input
              className={fieldClass}
              value={brief.audience}
              onChange={(e) => setBrief((b) => ({ ...b, audience: e.target.value }))}
              placeholder="Ex.: clientes da minha cidade, equipe interna…"
            />
          </Field>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h3 className="font-display text-xl font-semibold text-1">
            O que o projeto precisa ter?
          </h3>
          <Field label="Páginas ou módulos">
            <textarea
              className={`${fieldClass} min-h-[100px] resize-y`}
              value={brief.pagesOrModules}
              onChange={(e) =>
                setBrief((b) => ({ ...b, pagesOrModules: e.target.value }))
              }
              placeholder="Ex.: home, cardápio, checkout, painel de pedidos…"
            />
          </Field>
          <Field label="Sites de referência (opcional)">
            <input
              className={fieldClass}
              value={brief.references}
              onChange={(e) =>
                setBrief((b) => ({ ...b, references: e.target.value }))
              }
              placeholder="Links ou nomes de sites que você gosta"
            />
          </Field>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h3 className="font-display text-xl font-semibold text-1">
            Detalhes finais
          </h3>
          <Field label="Você já tem textos e fotos?">
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["yes", "Sim"],
                  ["partial", "Parcial"],
                  ["no", "Ainda não"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setBrief((b) => ({ ...b, contentReady: value }))}
                  className={cn(
                    "rounded-[var(--radius-md)] border px-2 py-2.5 text-sm",
                    brief.contentReady === value
                      ? "border-sky-400/40 bg-sky-400/10 text-1"
                      : "border-[var(--line)] text-2",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Integrações">
            <div className="flex flex-wrap gap-2">
              {INTEGRATION_OPTIONS.map((item) => {
                const on = brief.integrations.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      setBrief((b) => ({
                        ...b,
                        integrations: on
                          ? b.integrations.filter((i) => i !== item)
                          : [...b.integrations, item],
                      }))
                    }
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs",
                      on
                        ? "border-sky-400/40 bg-sky-400/10 text-sky-100"
                        : "border-[var(--line)] text-3",
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </Field>
          <Field label="Mais alguma coisa?">
            <textarea
              className={`${fieldClass} min-h-[80px] resize-y`}
              value={brief.notes}
              onChange={(e) => setBrief((b) => ({ ...b, notes: e.target.value }))}
              placeholder="Detalhes, prazos desejados, dúvidas…"
            />
          </Field>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-[var(--text-3)] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar
        </button>
        <button
          type="button"
          disabled={!canNext}
          onClick={onNext}
          className="btn-primary disabled:opacity-50"
        >
          {step >= 3 ? "Ver orçamento" : "Continuar"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function QuotePreview({
  phase,
  diagStep,
  diagnosisResult,
  brief,
  pricing,
}: {
  phase: Phase;
  diagStep: number;
  diagnosisResult: ReturnType<typeof diagnose> | null;
  brief: BriefAnswers;
  pricing: ReturnType<typeof priceFor> | null;
}) {
  return (
    <div className="surface flex h-full min-h-[420px] flex-col overflow-hidden">
      <ChromeBar title="webpulse · prévia" right={<ChatPresence />} />
      <div className="chat-stage flex flex-1 flex-col gap-3 px-5 py-6">
        <p className="mono mx-auto rounded-full border border-white/[0.08] bg-black/40 px-3 py-1 text-[10px] uppercase tracking-[0.08em] text-3">
          ao vivo
        </p>

        <div className="flex items-end gap-2.5">
          <span className="icon-tile h-8 w-8 shrink-0 rounded-full p-1.5">
            <WebPulseLogo size={20} className="h-full w-full" />
          </span>
          <div className="bubble bubble-in">
            {phase === "diagnosis" &&
              "Vou te fazer algumas perguntas rápidas para indicar o caminho certo."}
            {phase === "result" &&
              (diagnosisResult?.description ||
                "Pronto — veja o enquadramento ao lado.")}
            {phase === "brief" &&
              "Agora me conta a ideia com calma. Quanto mais detalhe, melhor o projeto."}
            {phase === "summary" &&
              `Orçamento montado. Pagando no site, eu reservo e entrego em até ${DELIVERY_WEEKS} semanas.`}
            <span className="bubble-meta mono">webpulse</span>
          </div>
        </div>

        {(phase === "brief" || phase === "summary") && brief.name && (
          <div className="bubble bubble-out ml-auto max-w-[90%]">
            {brief.name}
            {brief.businessGoal
              ? ` — ${brief.businessGoal.slice(0, 90)}${brief.businessGoal.length > 90 ? "…" : ""}`
              : ""}
          </div>
        )}

        {pricing && (phase === "summary" || phase === "result") && (
          <div className="mt-auto rounded-[var(--radius-md)] border border-white/[0.08] bg-black/30 p-4">
            <p className="mono flex items-center gap-2 text-[10px] uppercase tracking-[0.08em] text-sky-300">
              <Sparkles className="h-3 w-3" />
              Estimativa
            </p>
            <p className="mt-2 font-display text-lg font-semibold text-1">
              {pricing.label}
            </p>
            <p className="mt-1 text-sm text-2">
              {pricing.setupCents > 0 && (
                <>
                  {formatBRLFromCents(pricing.setupCents)} criação
                  {" · "}
                </>
              )}
              {formatBRLFromCents(pricing.monthlyCents)}/mês
            </p>
          </div>
        )}

        {phase === "diagnosis" && (
          <p className="mt-auto mono text-[11px] text-3">
            Passo {diagStep + 1}/{DIAGNOSIS_STEPS.length}
          </p>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm text-[var(--text-2)]">{label}</span>
      {children}
    </label>
  );
}

const fieldClass =
  "field w-full rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--background)] px-4 py-3 text-[var(--text-1)] outline-none transition placeholder:text-[var(--text-3)] focus:border-sky-400/50 focus:ring-1 focus:ring-sky-400/30";
