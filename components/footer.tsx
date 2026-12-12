"use client";

import Link from "next/link";
import { useRef, type MouseEvent } from "react";
import { ArrowRight, ArrowUp, ArrowUpRight, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Sculpture } from "./chapter";
import { LiveStatus } from "@/components/ui/chrome";
import { PulseLine } from "@/components/ui/pulse-line";

import { useBusinessStatus } from "@/lib/business-hours";
import {
  siteConfig,
  whatsappLink,
  instagramLink,
  githubLink,
} from "@/lib/site-config";

const navLinks = [
  { label: "Sobre", href: "#sobre" },
  { label: "Tecnologias", href: "#tecnologia" },
  { label: "Sistemas", href: "#sistemas" },
  { label: "Serviços", href: "#servicos" },
  { label: "Como funciona", href: "#processo" },
  { label: "Projetos", href: "#portfolio" },
  { label: "Dúvidas", href: "#faq" },
  { label: "Loja", href: "/loja" },
  { label: "Contato", href: "#contato" },
];

const serviceLinks = [
  "Sites institucionais",
  "Lojas e e-commerce",
  "Sistemas de gestão",
  "Integrações e automação",
  "Design de interface",
  "Manutenção e evolução",
];

const contactLinks = [
  {
    label: "WhatsApp",
    value: "Resposta em até 24h",
    href: whatsappLink("Olá! Vim pelo site da WebPulse."),
  },
  {
    label: "Instagram",
    value: `@${siteConfig.instagram}`,
    href: instagramLink,
  },
  { label: "GitHub", value: `@${siteConfig.github}`, href: githubLink },
];

function ColumnTitle({ children }: { children: string }) {
  return (
    <p className="eyebrow mb-5">
      <span aria-hidden className="eyebrow-rule" />
      {children}
    </p>
  );
}

/** Horário de atendimento com relógio de Brasília ao vivo. */
function Availability() {
  const status = useBusinessStatus();
  const online = status?.online ?? true;
  const { open, close } = siteConfig.hours;

  return (
    <div className="space-y-2">
      <LiveStatus online={online}>
        {online ? "Online agora" : `Fora do horário · volto às ${open}h`}
      </LiveStatus>
      <p className="mono text-[11px] text-3">
        Seg.–sáb., {open}h–{close}h ·{" "}
        <span className="tabular text-2">{status?.time ?? "--:--"}</span> em
        Brasília
      </p>
    </div>
  );
}

/**
 * Marca gigante no fim da página. O preenchimento azul acompanha o scroll
 * (view-timeline em app/motion.css) e um brilho segue o cursor sobre o
 * contorno — posição passada por CSS vars, sem re-render.
 */
function GiantMark() {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <div ref={ref} onMouseMove={handleMove} aria-hidden className="footer-mark">
      <div className="footer-mark-inner">
        <span className="footer-mark-outline">WebPulse</span>
        <span className="footer-mark-fill">WebPulse</span>
        <span className="footer-mark-glow">WebPulse</span>
      </div>
    </div>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="wp-footer relative">
      <PulseLine className="pointer-events-none absolute inset-x-0 top-0 -translate-y-1/2 opacity-90" />
      <div className="wp-wrap">
        <div className="wp-row">
          <div>
            <h2 className="wp-title">
              Vamos <em>conversar?</em>
            </h2>
            <div className="wp-actions">
              <a
                href={whatsappLink(
                  "Olá! Vim pelo site da WebPulse e quero um orçamento.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="wp-cta"
              >
                <MessageCircle size={18} />
                WhatsApp
              </a>
              <a href="#contato" className="wp-link">
                Orçamento <ArrowRight size={18} />
              </a>
            </div>
          </div>
          <Sculpture pose="end" />
        </div>
        {/* Colunas */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-16 md:py-20 lg:grid-cols-12 lg:gap-8">
          <Reveal className="col-span-2 lg:col-span-4">
            <a href="#top" className="text-2xl font-bold tracking-tight">
              WebPulse
            </a>
            <p className="mt-5 max-w-[32ch] text-sm text-2">
              Estúdio de software. Atendimento remoto em todo o Brasil.
            </p>
            <div className="mt-8">
              <Availability />
            </div>
          </Reveal>

          <Reveal delay={0.06} as="nav" className="lg:col-span-2">
            <ColumnTitle>Navegação</ColumnTitle>
            <ul className="space-y-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="link-u text-sm text-2 hover:text-1"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-3">
            <ColumnTitle>Serviços</ColumnTitle>
            <ul className="space-y-3">
              {serviceLinks.map((label) => (
                <li key={label}>
                  <a
                    href="#servicos"
                    className="link-u text-sm text-2 hover:text-1"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.18} className="col-span-2 lg:col-span-3">
            <ColumnTitle>Contato</ColumnTitle>
            <ul className="border-t border-white/[0.07]">
              {contactLinks.map((link) => (
                <li key={link.label} className="border-b border-white/[0.07]">
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 py-3.5"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-1">
                        {link.label}
                      </span>
                      <span className="mono block truncate text-[11px] text-3">
                        {link.value}
                      </span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-white/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-300" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Linha final */}
        <div className="mono flex flex-col gap-4 border-t border-white/[0.07] py-6 text-[11px] text-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} WebPulse. Todos os direitos reservados.</p>
          <p className="hidden md:block">
            Feito sob medida · Next.js + Three.js
          </p>
          <a
            href="#top"
            className="group inline-flex items-center gap-2 text-2 hover:text-1"
          >
            Voltar ao topo
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>

      <GiantMark />
    </footer>
  );
}
