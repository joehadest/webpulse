"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { useBusinessStatus } from "@/lib/business-hours";
import {
  siteConfig,
  whatsappLink,
  instagramLink,
  githubLink,
} from "@/lib/site-config";

export function Footer() {
  const status = useBusinessStatus();
  const { open, close } = siteConfig.hours;
  return (
    <footer className="landing-footer">
      <div className="footer-band">
        <div className="footer-links">
          <div>
            <a
              className="landing-brand"
              aria-label="WebPulse, início"
              href="#top"
            >
              WebPulse
            </a>
            <p>Atendimento em todo o Brasil</p>
            <p>
              Segunda a sábado, das {open}h às {close}h
            </p>
            {status && (
              <p data-online={status.online}>{status.time} em Brasília</p>
            )}
          </div>
          <nav aria-label="Estúdio">
            <strong>Estúdio</strong>
            <a href="#servicos">Serviços</a>
            <a href="#portfolio">Projetos</a>
            <a href="#sobre">Sobre</a>
            <a href="#processo">Como funciona</a>
          </nav>
          <nav aria-label="Atendimento">
            <strong>Atendimento</strong>
            <a href="#contato">Orçamento</a>
            <Link href="/loja">Planos</Link>
            <Link href="/conta">Minha conta</Link>
            <a href="#faq">Dúvidas</a>
          </nav>
          <nav aria-label="Redes sociais">
            <strong>Contato</strong>
            {[
              ["WhatsApp", whatsappLink("Olá! Vim pelo site da WebPulse.")],
              ["Instagram", instagramLink],
              ["GitHub", githubLink],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label} <ArrowUpRight size={15} aria-hidden />
              </a>
            ))}
          </nav>
        </div>
      </div>
      <div className="landing-wrap">
        <div className="outro-art" aria-hidden />
        <div className="landing-signature" aria-hidden>
          {Array.from(siteConfig.name, (letter, index) => (
            <span key={index} style={{ "--i": index } as CSSProperties}>
              {letter}
            </span>
          ))}
        </div>
        <div className="footer-credit">
          <p>© {new Date().getFullYear()} WebPulse</p>
          <a href="#top">
            Voltar ao topo <ArrowUp size={16} aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
