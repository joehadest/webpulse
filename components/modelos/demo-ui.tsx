"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Minus,
  Plus,
  X,
  Store,
  PanelsTopLeft,
} from "lucide-react";
import { WebPulseLogo } from "@/components/ui/webpulse-logo";
import { cn } from "@/lib/utils";

export type DemoView = "cliente" | "painel";

export type DemoPlan = { href: string; price: string | null };

/** Moldura comum dos modelos: marca, troca de visão e chamada para assinar. */
export function DemoShell({
  modelo,
  kind,
  view,
  onView,
  badge = 0,
  plan,
  children,
}: {
  modelo: string;
  kind: "cardapio" | "loja";
  view: DemoView;
  onView: (view: DemoView) => void;
  /** Pedidos novos que o dono ainda não viu. */
  badge?: number;
  plan: DemoPlan;
  children: ReactNode;
}) {
  const menu = kind === "cardapio";
  const help =
    view === "cliente"
      ? menu
        ? "Monte um pedido para a mesa. Depois, abra o painel para acompanhar o preparo."
        : "Escolha uma peça e simule a compra. Depois, abra o painel para gerenciar o envio."
      : menu
        ? "Avance os pedidos da cozinha e confira o que muda na visão do cliente."
        : "Atualize o status de um pedido ou ajuste preços e estoque na aba Produtos.";
  return (
    <div className="demo-space" data-model={kind}>
      <header className="suite-bar">
        <div className="shell flex items-center justify-between">
          <Link href="/" className="suite-brand" aria-label="WebPulse, início">
            <WebPulseLogo decorative size={50} loading="eager" />
            WebPulse
          </Link>
          <nav className="demo-tabs" aria-label="Visão da demonstração">
            <button
              aria-pressed={view === "cliente"}
              onClick={() => onView("cliente")}
            >
              <Store size={17} />
              Cliente
            </button>
            <button
              aria-pressed={view === "painel"}
              onClick={() => onView("painel")}
            >
              <PanelsTopLeft size={17} />
              Painel da equipe
              {badge > 0 && (
                <span className="demo-badge">
                  {badge}
                  <span className="sr-only"> novos pedidos</span>
                </span>
              )}
            </button>
          </nav>
          <Link href={plan.href} className="btn-primary demo-plan">
            Ver planos{plan.price && <span> · {plan.price}/mês</span>}
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </header>
      <div className="shell demo-layout">
        <aside className="demo-guide">
          <p className="section-label">Demonstração</p>
          <h2>{modelo}</h2>
          <p className="demo-help" aria-live="polite">
            {help}
          </p>
          <p className="demo-disclaimer">
            Simulação sem cobrança ou envio de dados. Recarregue para reiniciar.
          </p>
          <Link className="back-link" href="/loja">
            ← Todos os modelos
          </Link>
        </aside>
        <main className="demo-screen" key={view}>
          {children}
        </main>
      </div>
    </div>
  );
}

const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])";

/** Janela que sobe de baixo no celular e fica centralizada no computador. */
export function Sheet({
  title,
  subtitle,
  onClose,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close.current();
      if (event.key !== "Tab" || !ref.current) return;
      const items = ref.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === ref.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="demo-dialog flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-[var(--line-strong)] bg-[var(--surface-raised)] shadow-2xl outline-none sm:max-w-lg sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold leading-snug text-1">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-xs text-3">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] text-2 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>
        {footer && (
          <div className="border-t border-[var(--line)] px-5 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  label,
  format,
  step = 1,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** O que está sendo ajustado, para leitores de tela. */
  label: string;
  format?: (value: number) => string;
  step?: number;
}) {
  const button =
    "flex h-10 w-10 items-center justify-center text-1 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:text-white/25";
  return (
    <div className="inline-flex shrink-0 items-center overflow-hidden rounded-xl border border-[var(--line-strong)] bg-white/[0.03]">
      <button
        type="button"
        className={button}
        disabled={value - step < min}
        onClick={() => onChange(value - step)}
        aria-label={`Diminuir ${label}`}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span
        className="tabular min-w-9 px-1 text-center text-sm font-semibold text-1"
        aria-live="polite"
      >
        {format ? format(value) : value}
      </span>
      <button
        type="button"
        className={button}
        disabled={value + step > max}
        onClick={() => onChange(value + step)}
        aria-label={`Aumentar ${label}`}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Botão de ação dos modelos, na cor da marca. */
export const demoButton =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-400 px-5 text-sm font-bold text-neutral-950 transition hover:bg-sky-300 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40";

export const demoChip = (active: boolean) =>
  cn(
    "min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-[13px] font-semibold transition-colors",
    active
      ? "border-sky-400 bg-sky-400/15 text-sky-200"
      : "border-[var(--line-strong)] text-2 hover:text-white",
  );

export const demoCard =
  "rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)]";

/** Recursos que existem no sistema mas não são simulados no modelo. */
export function AlsoIncluded({ items }: { items: string[] }) {
  return (
    <section className="mt-10 border-t border-[var(--line-strong)] py-6">
      <h2 className="text-sm font-semibold text-1">
        Também faz parte do sistema
      </h2>
      <p className="mt-1 text-xs text-3">
        Recursos disponíveis na assinatura, fora desta demonstração.
      </p>
      <ul className="mt-4 grid gap-2 text-sm text-2 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5">
            <span
              aria-hidden
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400"
            />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
