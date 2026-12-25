"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { ArrowUpRight, Menu, X, UserRound } from "lucide-react";
import Link from "next/link";
import { useAccount } from "./account/account-chip";
import { Avatar } from "./account/avatar";
import { firstName } from "@/lib/profile";
import { whatsappLink } from "@/lib/site-config";
import styles from "./navbar.module.css";

const links = [
  ["hero", "Início"],
  ["servicos", "Serviços"],
  ["portfolio", "Projetos"],
  ["sobre", "Sobre"],
  ["tecnologia", "Tecnologia"],
  ["faq", "Dúvidas"],
] as const;

const contact = whatsappLink(
  "Olá! Vi o site da WebPulse e quero conversar sobre um projeto.",
);

export function Navbar() {
  const account = useAccount();
  const headerRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef(new Map<string, HTMLAnchorElement>());
  const dialog = useRef<HTMLDialogElement>(null);

  const [section, setSection] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [pillReady, setPillReady] = useState(false);

  useEffect(() => {
    const ids = [...links.map(([id]) => id), "contato"];
    const landing = headerRef.current?.closest(".landing");
    const coarse = window.matchMedia("(pointer: coarse)");
    let raf = 0;
    let measureRaf = 0;
    let orientTimer = 0;
    let lastWidth = window.innerWidth;
    let stableHeight = window.innerHeight;
    let cachedMaxScroll = 1;
    let sectionTops: { id: string; top: number }[] = [];
    let lastProgress = "";

    function measureLayout() {
      const y = window.scrollY;
      cachedMaxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - stableHeight,
      );
      const next: { id: string; top: number }[] = [];
      for (const id of ids) {
        const element = document.getElementById(id);
        if (element) {
          next.push({ id, top: element.getBoundingClientRect().top + y });
        }
      }
      sectionTops = next;
    }

    function update() {
      raf = 0;
      const y = Math.max(0, window.scrollY);
      const cutoff = y + stableHeight * 0.33;
      let current = "hero";
      for (let i = sectionTops.length - 1; i >= 0; i--) {
        if (sectionTops[i].top <= cutoff) {
          current = sectionTops[i].id;
          break;
        }
      }
      setSection(current);
      // Under the loading screen the full bar is drawn once, unseen: the first
      // scroll then finds its GPU programs compiled, instead of stopping for them.
      const loading = landing?.getAttribute("data-boot") === "loading";
      setScrolled((prev) => loading || (prev ? y > 16 : y > 48));

      const progress = Math.min(1, Math.max(0, y / cachedMaxScroll));
      const progressStr = progress.toFixed(4);
      if (progressStr !== lastProgress) {
        lastProgress = progressStr;
        headerRef.current?.style.setProperty("--scroll-progress", progressStr);
      }
    }

    function schedule() {
      if (!raf) raf = requestAnimationFrame(update);
    }

    function scheduleLayout() {
      if (measureRaf) return;
      measureRaf = requestAnimationFrame(() => {
        measureRaf = 0;
        measureLayout();
        schedule();
      });
    }

    function onResize() {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const widthChanged = Math.abs(nextWidth - lastWidth) > 1;
      if (!widthChanged && coarse.matches) {
        // Ignore iOS Safari / mobile browser toolbar height-only resize deltas.
        return;
      }
      lastWidth = nextWidth;
      stableHeight = nextHeight;
      scheduleLayout();
    }

    function onOrientation() {
      window.clearTimeout(orientTimer);
      orientTimer = window.setTimeout(() => {
        lastWidth = window.innerWidth;
        stableHeight = window.innerHeight;
        scheduleLayout();
      }, 180);
    }

    const resize = new ResizeObserver(scheduleLayout);
    resize.observe(document.body);
    const boot = new MutationObserver(update);
    if (landing) boot.observe(landing, { attributeFilter: ["data-boot"] });
    measureLayout();
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onOrientation);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(measureRaf);
      window.clearTimeout(orientTimer);
      resize.disconnect();
      boot.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onOrientation);
    };
  }, []);

  const syncPill = useCallback(() => {
    const nav = navRef.current;
    if (!nav || window.innerWidth <= 1120) return;
    const active = linkRefs.current.get(section);
    if (!active || active.offsetWidth === 0) {
      nav.style.setProperty("--pill-o", "0");
      return;
    }
    nav.style.setProperty("--pill-x", `${active.offsetLeft}px`);
    nav.style.setProperty("--pill-w", `${active.offsetWidth}px`);
    nav.style.setProperty("--pill-o", "1");
  }, [section]);

  useLayoutEffect(() => {
    syncPill();
    if (!pillReady) {
      const id = requestAnimationFrame(() => setPillReady(true));
      return () => cancelAnimationFrame(id);
    }
  }, [syncPill, pillReady]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const observer = new ResizeObserver(syncPill);
    observer.observe(nav);
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) syncPill();
    });
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [syncPill]);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const row = rowRef.current;
    if (!row) return;
    const rect = row.getBoundingClientRect();
    row.style.setProperty("--mx", `${(event.clientX - rect.left).toFixed(1)}px`);
    row.style.setProperty("--my", `${(event.clientY - rect.top).toFixed(1)}px`);
    row.dataset.hover = "true";
  }

  function handlePointerLeave() {
    const row = rowRef.current;
    if (!row) return;
    delete row.dataset.hover;
  }

  const sheetNavigation = links.map(([id, label]) => (
    <a
      key={id}
      href={"#" + id}
      aria-current={id === section ? "location" : undefined}
    >
      {label}
    </a>
  ));

  const profile = (
    <Link
      href={account ? "/conta" : "/login?next=/conta"}
      className={styles.profile}
    >
      {account ? (
        <>
          <Avatar
            name={account.name}
            url={account.avatarUrl}
            className="h-7 w-7 text-xs text-blue-800"
          />
          <span>{firstName(account.name)}</span>
        </>
      ) : (
        <>
          <UserRound size={17} strokeWidth={1.8} aria-hidden />
          Entrar
        </>
      )}
    </Link>
  );

  return (
    <header ref={headerRef} className={styles.bar} data-scrolled={scrolled}>
      <div
        ref={rowRef}
        className={`landing-wrap ${styles.row}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <span className={styles.glass} aria-hidden="true" />
        <span className={styles.spotlight} aria-hidden="true" />
        <span className={styles.progressTrack} aria-hidden="true">
          <span className={styles.progressFill} />
        </span>

        <a
          href="#top"
          className={`landing-brand ${styles.brand}`}
          aria-label="WebPulse, início"
        >
          WebPulse
        </a>

        <nav
          ref={navRef}
          aria-label="Principal"
          className={styles.links}
          data-pill-ready={pillReady}
        >
          <span className={styles.pill} aria-hidden="true" />
          {links.map(([id, label]) => (
            <a
              key={id}
              ref={(node) => {
                if (node) linkRefs.current.set(id, node);
                else linkRefs.current.delete(id);
              }}
              href={"#" + id}
              aria-current={id === section ? "location" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className={styles.actions}>
          {profile}
          <a
            className={styles.talk}
            href={contact}
            target="_blank"
            rel="noopener noreferrer"
          >
            Fale conosco <ArrowUpRight size={17} aria-hidden />
          </a>
          <button
            className={styles.open}
            aria-label="Abrir menu"
            aria-haspopup="dialog"
            onClick={(event) => {
              dialog.current?.showModal();
              if (event.detail > 0) dialog.current?.focus();
            }}
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      <dialog
        ref={dialog}
        tabIndex={-1}
        className={styles.sheet}
        aria-label="Menu"
        onClick={(event) => {
          if (
            event.target === dialog.current ||
            (event.target as Element).closest("a")
          )
            dialog.current?.close();
        }}
      >
        <div className={styles.sheetInner}>
          <div className={styles.sheetHeader}>
            <a className="landing-brand" href="#top">
              WebPulse
            </a>
            <button
              aria-label="Fechar menu"
              onClick={() => dialog.current?.close()}
            >
              <X size={22} />
            </button>
          </div>
          <nav aria-label="Seções">
            {sheetNavigation}
            <a href="#sistemas">Planos WebPulse</a>
            <a href="#contato">Orçamento</a>
          </nav>
          <div className={styles.sheetFooter}>
            {profile}
            <a
              className={styles.sheetTalk}
              href={contact}
              target="_blank"
              rel="noopener noreferrer"
            >
              Fale conosco <ArrowUpRight size={17} aria-hidden />
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
