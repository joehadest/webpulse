"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, UserRound } from "lucide-react";
import { AccountChip, useAccount } from "./account/account-chip";
import { WebPulseLogo } from "./ui/webpulse-logo";
import { whatsappLink } from "@/lib/site-config";
import styles from "./navbar.module.css";

const links = [
  ["hero", "Início"],
  ["servicos", "Serviços"],
  ["portfolio", "Projetos"],
  ["sobre", "Sobre"],
  ["sistemas", "Sistemas"],
];
const more = [
  ["processo", "Como funciona"],
  ["tecnologia", "Tecnologias"],
  ["faq", "Dúvidas"],
  ["contato", "Orçamento"],
];
const contact = whatsappLink(
  "Olá! Vi o site da WebPulse e quero conversar sobre um projeto.",
);

function Trace() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 38 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path pathLength="1" d="M1 9h9l3-5 4 10 5-13 4 8h11" />
    </svg>
  );
}

function useSection() {
  const [section, setSection] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const root = document.getElementById("top")!;
    let frame = 0;
    let positions: { id: string; top: number }[] = [];
    function update() {
      frame = 0;
      const line = window.scrollY + innerHeight * 0.38;
      let active = "hero";
      for (const position of positions) {
        if (position.top > line) break;
        active = position.id;
      }
      setSection(active);
      setScrolled(window.scrollY > 24);
    }
    function measure() {
      positions = Array.from(
        root.querySelectorAll(":scope > section[id]"),
        (el) => ({
          id: el.id,
          top: el.getBoundingClientRect().top + window.scrollY,
        }),
      );
      queue();
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", measure);
    };
  }, []);
  return { section, scrolled };
}

export function Navbar1() {
  const { section, scrolled } = useSection();
  const [expanded, setExpanded] = useState(false);
  const account = useAccount();
  const menu = useRef<HTMLDialogElement>(null);
  const next = useRef<string | null>(null);
  const router = useRouter();

  function open() {
    const dialog = menu.current!;
    next.current = null;
    if (!dialog.open) {
      dialog.toggleAttribute(
        "data-scrollbar",
        innerWidth > document.documentElement.clientWidth,
      );
      dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector("button")?.focus({ preventScroll: true });
      // Commit the collapsed style before starting the first transition.
      dialog.getBoundingClientRect();
    }
    setExpanded(true);
  }

  function close(href: string | null = null) {
    next.current = href;
    setExpanded(false);
  }

  useEffect(() => {
    const dialog = menu.current!;
    if (expanded || !dialog.open) return;
    let cancelled = false;
    // Keep native focus containment until the exit finishes. Reopening
    // interrupts this transition without closing the new menu.
    Promise.allSettled(dialog.getAnimations().map((a) => a.finished)).then(
      () => {
        if (cancelled || !dialog.open) return;
        dialog.close();
        const href = next.current;
        if (!href) return;
        if (href.startsWith("#")) {
          if (location.hash === href)
            document.getElementById(href.slice(1))?.scrollIntoView();
          else location.hash = href;
        } else {
          router.push(href);
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [expanded, router]);

  function follow(event: MouseEvent<HTMLDialogElement>) {
    if (
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = (event.target as Element).closest("a");
    if (!link || link.target || link.origin !== location.origin) return;
    event.preventDefault();
    close(link.getAttribute("href"));
  }

  function item([id, label]: string[], index: number) {
    return (
      <a
        key={id}
        href={"#" + id}
        style={{ "--order": index } as CSSProperties}
        aria-current={id === section ? "location" : undefined}
      >
        <Trace />
        <span>{label}</span>
      </a>
    );
  }

  function row(inside: boolean) {
    return (
      <div className={`wp-wrap ${styles.row}`}>
        <a href="#top" className={styles.brand} aria-label="WebPulse, início">
          <WebPulseLogo decorative size={50} loading="eager" />
          WebPulse
        </a>
        {!inside && (
          <nav className={styles.inline} aria-label="Principal">
            {links.map(item)}
          </nav>
        )}
        <div className={styles.tools}>
          {!inside && (
            <div className={styles.account}>
              <AccountChip account={account} />
            </div>
          )}
          <a
            className={styles.talk}
            href={contact}
            target="_blank"
            rel="noopener noreferrer"
          >
            Fale conosco <ArrowUpRight size={17} aria-hidden />
          </a>
          <button
            type="button"
            className={styles.toggle}
            aria-label={inside ? "Fechar menu" : "Abrir menu"}
            aria-haspopup={inside ? undefined : "dialog"}
            aria-expanded={inside ? undefined : expanded}
            aria-controls={inside ? undefined : "wp-navigation"}
            onClick={() => (inside && expanded ? close() : open())}
          >
            <span aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <header
      className={styles.bar}
      data-scrolled={scrolled}
      data-expanded={expanded}
    >
      <a href="#servicos" className={styles.skip}>
        Pular para o conteúdo
      </a>
      {row(false)}
      <dialog
        id="wp-navigation"
        className={styles.menu}
        ref={menu}
        aria-label="Menu de navegação"
        onClickCapture={follow}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
      >
        {row(true)}
        <div className={`wp-wrap ${styles.directory}`}>
          <div className={styles.stage} aria-hidden="true">
            <svg viewBox="0 0 800 600" preserveAspectRatio="none" fill="none">
              {Array.from({ length: 8 }, (_, i) => (
                <path
                  key={i}
                  d={`M0 ${470 + i * 16} C320 450 500 ${370 - i * 28} 800 ${96 + i * 18}`}
                />
              ))}
            </svg>
            <div className={styles.art} />
          </div>
          <nav className={styles.main} aria-label="Seções">
            {links.map(item)}
          </nav>
          <div className={styles.lower}>
            <nav className={styles.more} aria-label="Mais seções">
              {more.map(item)}
            </nav>
            <div className={styles.profile}>
              {!account && <UserRound size={18} aria-hidden />}
              <AccountChip account={account} menu />
              <ArrowUpRight size={16} aria-hidden />
            </div>
          </div>
        </div>
      </dialog>
    </header>
  );
}
