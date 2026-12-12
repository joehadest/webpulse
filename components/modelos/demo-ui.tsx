"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, X } from "lucide-react";
import { WebPulseLogo } from "@/components/ui/webpulse-logo";
import { cn } from "@/lib/utils";

export type DemoView = "cliente" | "painel";

export type DemoPlan = { href: string; price: string | null };

/** Moldura comum dos modelos: marca, troca de visão e chamada para assinar. */
export function DemoShell({
  modelo,
  ownerLabel,
  view,
  onView,
  badge = 0,
  plan,
  children,
}: {
  modelo: string;
  ownerLabel: string;
  view: DemoView;
  onView: (view: DemoView) => void;
  /** Pedidos novos que o dono ainda não viu. */
  badge?: number;
  plan: DemoPlan;
  children: ReactNode;
}) {
  const tabs: { id: DemoView; label: string }[] = [
    { id: "cliente", label: "O que o cliente vê" },
    { id: "painel", label: ownerLabel },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-background/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center px-4 sm:px-8 md:flex-nowrap md:gap-4">
          <Link
            href="/loja"
            className="flex h-14 min-w-0 flex-1 items-center gap-2.5 text-1 md:h-16"
            aria-label="Voltar para a loja da WebPulse"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-3" aria-hidden />
            <WebPulseLogo size={32} className="h-8 w-8 shrink-0" />
            <span className="min-w-0">
              <span className="mono block text-[10px] uppercase tracking-[0.12em] text-sky-300">Modelo</span>
              <span className="block truncate text-sm font-semibold">{modelo}</span>
            </span>
          </Link>

          <div className="order-3 flex h-14 w-full items-center md:order-none md:h-16 md:w-auto">
            <div role="group" aria-label="Visão do modelo" className="flex w-full rounded-full border border-[var(--line-strong)] bg-white/[0.03] p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={view === tab.id}
                  onClick={() => onView(tab.id)}
                  className={cn(
                    "relative min-h-9 flex-1 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold transition-colors",
                    view === tab.id ? "bg-sky-400 text-neutral-950" : "text-2 hover:text-white",
                  )}
                >
                  {tab.label}
                  {tab.id === "painel" && badge > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-bold text-neutral-950">
                      {badge}
                      <span className="sr-only"> pedido novo</span>
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex h-14 items-center justify-end md:h-16 md:flex-1">
            <Link href={plan.href} className="btn-primary h-10 px-4 text-[13px]">
              Assinar
              {plan.price && <span className="hidden sm:inline">· {plan.price}/mês</span>}
            </Link>
          </div>
        </div>
      </header>

      <p className="border-b border-sky-400/15 bg-sky-400/[0.06] px-4 py-2 text-center text-xs leading-relaxed text-sky-100/80">
        Demonstração com dados de exemplo. Nada é enviado nem cobrado; recarregue a página para recomeçar.
      </p>

      <main>{children}</main>
    </div>
  );
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])';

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
      if (event.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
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
        className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-[var(--line-strong)] bg-[var(--surface-raised)] shadow-2xl outline-none sm:max-w-lg sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold leading-snug text-1">{title}</h2>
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
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">{children}</div>
        {footer && <div className="border-t border-[var(--line)] px-5 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-4">{footer}</div>}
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
      <button type="button" className={button} disabled={value - step < min} onClick={() => onChange(value - step)} aria-label={`Diminuir ${label}`}>
        <Minus className="h-4 w-4" />
      </button>
      <span className="tabular min-w-9 px-1 text-center text-sm font-semibold text-1" aria-live="polite">
        {format ? format(value) : value}
      </span>
      <button type="button" className={button} disabled={value + step > max} onClick={() => onChange(value + step)} aria-label={`Aumentar ${label}`}>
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
    active ? "border-sky-400 bg-sky-400/15 text-sky-200" : "border-[var(--line-strong)] text-2 hover:text-white",
  );

export const demoCard = "rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)]";

/** Recursos que existem no sistema mas não são simulados no modelo. */
export function AlsoIncluded({ items }: { items: string[] }) {
  return (
    <section className="mt-10 rounded-2xl border border-dashed border-[var(--line-strong)] p-5">
      <h2 className="text-sm font-semibold text-1">Também faz parte do sistema</h2>
      <p className="mt-1 text-xs text-3">Não aparece nesta demonstração, mas vem no painel.</p>
      <ul className="mt-4 grid gap-2 text-sm text-2 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5">
            <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
