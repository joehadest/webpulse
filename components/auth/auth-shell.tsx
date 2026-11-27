import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight, Check, LockKeyhole } from "lucide-react";
import { SiteChrome } from "@/components/site-chrome";
import { ChromeBar } from "@/components/ui/chrome";
import { FormMessage } from "@/components/auth/form-message";

/*
 * Moldura das telas de conta (entrar, criar, recuperar, nova senha).
 * À esquerda, uma prévia da área do cliente — mostra o que a pessoa ganha
 * ao entrar, em vez de prometer em texto. À direita, o formulário.
 * Server Component: animações de entrada são CSS (.auth-in, em motion.css).
 */

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

const trust = [
  "Sem cartão no cadastro",
  "Pagamento pelo Mercado Pago",
  "Cancele quando quiser",
];

/** Prévia decorativa da área do cliente (conteúdo fictício). */
function AreaPreview() {
  const steps = ["Pago", "Em produção", "Entregue"];
  return (
    <div className="area-preview surface auth-in overflow-hidden" style={d(0.3)} aria-hidden>
      <ChromeBar title="webpulse · minha área" />
      <div className="space-y-4 p-5">
        <div className="flex items-center gap-3">
          <span className="area-avatar">MR</span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-1">Olá, Marina</p>
            <p className="mono truncate text-[11px] text-3">marina@estudiomr.com</p>
          </div>
        </div>

        <div className="area-card auth-in" style={d(0.45)}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-1">Landing / site</p>
              <p className="mono mt-0.5 text-[11px] text-3">Projeto sob medida</p>
            </div>
            <span className="pill pill-violet">Em produção</span>
          </div>
          <div className="area-track mt-4">
            <span className="area-track-fill" />
          </div>
          <div className="mono mt-2 grid grid-cols-3 text-[10px] uppercase tracking-[0.06em] text-3">
            {steps.map((step, i) => (
              <span key={step} className={i === 0 ? "" : i === 1 ? "text-center text-violet-200" : "text-right"}>
                {step}
              </span>
            ))}
          </div>
        </div>

        <div className="area-card auth-in" style={d(0.6)}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-1">Gestão Pro · Mensal</p>
              <p className="mono mt-0.5 text-[11px] text-3">Renova em 12/01</p>
            </div>
            <span className="pill pill-green">Ativa</span>
          </div>
          <span className="area-open mt-4">
            Abrir sistema <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  note,
  panelTitle = "conta · acesso",
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  note?: string | null;
  panelTitle?: string;
  children: ReactNode;
}) {
  return (
    <SiteChrome>
      <div className="auth-stage">
        <div aria-hidden className="auth-glow" />
        <div className="shell auth-grid">
          {/* Vitrine — só em telas largas */}
          <aside className="auth-showcase">
            <p className="eyebrow auth-in" style={d(0)}>
              <span className="eyebrow-index">●</span>
              <span aria-hidden className="eyebrow-rule" />
              Sua área WebPulse
            </p>
            <h2 className="display-lg auth-in mt-5 max-w-[17ch] text-1" style={d(0.08)}>
              Seu projeto, sua assinatura{" "}
              <span className="text-3">e seus acessos num lugar só.</span>
            </h2>

            <AreaPreview />

            <ul className="auth-in mt-8 space-y-2.5" style={d(0.75)}>
              {trust.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-2">
                  <Check className="h-4 w-4 text-sky-300" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </aside>

          {/* Formulário */}
          <section className="auth-main">
            <div className="mx-auto w-full max-w-[26rem]">
              <p className="eyebrow auth-in" style={d(0.05)}>
                <span aria-hidden className="eyebrow-rule" />
                {eyebrow}
              </p>
              <h1 className="auth-in mt-4 font-display text-[clamp(1.85rem,1.4rem+1.4vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-1" style={d(0.1)}>
                {title}
              </h1>
              <p className="auth-in mt-3 leading-relaxed text-2" style={d(0.15)}>
                {subtitle}
              </p>

              {note && (
                <div className="auth-in mt-5" style={d(0.2)}>
                  <FormMessage tone="info" message={note} />
                </div>
              )}

              <div className="auth-panel surface beam-border auth-in mt-7 overflow-hidden" style={d(0.22)}>
                <ChromeBar
                  title={panelTitle}
                  right={
                    <span className="mono inline-flex items-center gap-1.5 text-[11px] text-3">
                      <LockKeyhole className="h-3 w-3" aria-hidden />
                      conexão segura
                    </span>
                  }
                />
                <div className="p-6 md:p-7">{children}</div>
              </div>

              {/* No celular a vitrine some; a confiança fica aqui */}
              <ul className="mono mt-6 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[11px] text-3 lg:hidden">
                {trust.map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="h-3 w-3 text-sky-300" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </SiteChrome>
  );
}
