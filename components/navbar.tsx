"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AccountChip } from "./account/account-chip";
import { WebPulseLogo } from "./ui/webpulse-logo";
import { whatsappLink } from "@/lib/site-config";

const links = [
  ["hero", "Início"],
  ["servicos", "Serviços"],
  ["portfolio", "Projetos"],
  ["sobre", "Sobre"],
  ["sistemas", "Sistemas"],
];
const more = [
  ["tecnologia", "Tecnologias"],
  ["processo", "Como funciona"],
  ["faq", "Dúvidas"],
  ["contato", "Orçamento"],
];

export function Navbar1() {
  const [section, setSection] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [opened, setOpened] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function update() {
      setScrolled(window.scrollY > 24);
      let active = "hero";
      for (const node of Array.from(
        document.querySelectorAll<HTMLElement>(".wp section[id]"),
      ))
        if (node.getBoundingClientRect().top <= innerHeight * 0.38)
          active = node.id;
      setSection(active);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const item = ([id, label]: string[]) => (
    <a
      key={id}
      href={"#" + id}
      aria-current={id === section ? "location" : undefined}
      onClick={() => menu.current?.close()}
    >
      {label}
    </a>
  );
  return (
    <header className="wp-bar" data-scrolled={scrolled}>
      <a href="#servicos" className="wp-skip">
        Pular para o conteúdo
      </a>
      <div className="wp-wrap">
        <a href="#top" className="wp-brand" aria-label="WebPulse, início">
          <WebPulseLogo size={50} loading="eager" />
          WebPulse
        </a>
        <nav aria-label="Principal">{links.map(item)}</nav>
        <div className="wp-tools">
          <div className="wp-account">
            <AccountChip />
          </div>
          <a
            className="wp-talk"
            href={whatsappLink(
              "Olá! Vi o site da WebPulse e quero conversar sobre um projeto.",
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            Fale conosco <ArrowUpRight size={17} />
          </a>
          <button
            type="button"
            className="wp-open"
            aria-label="Abrir menu"
            aria-haspopup="dialog"
            onClick={() => {
              setOpened(true);
              menu.current?.showModal();
            }}
          >
            <Menu />
          </button>
        </div>
      </div>
      <dialog ref={menu} aria-label="Menu de navegação">
        <button aria-label="Fechar menu" onClick={() => menu.current?.close()}>
          <X />
        </button>
        <nav>
          {links.map(item)}
          {more.map(item)}
          {opened && <AccountChip menu />}
        </nav>
      </dialog>
    </header>
  );
}
