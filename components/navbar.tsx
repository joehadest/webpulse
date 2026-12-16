"use client";

import { useEffect, useRef, useState } from "react";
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
];
const contact = whatsappLink(
  "Olá! Vi o site da WebPulse e quero conversar sobre um projeto.",
);

export function Navbar() {
  const account = useAccount();
  const dialog = useRef<HTMLDialogElement>(null);
  const [section, setSection] = useState("hero");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const ids = [...links.map(([id]) => id), "contato"];
    function sync() {
      const current = ids.findLast((id) => {
        const element = document.getElementById(id);
        return (
          element && element.getBoundingClientRect().top <= innerHeight * 0.33
        );
      });
      setSection(current ?? "hero");
      setScrolled(window.scrollY > 20);
    }
    const resize = new ResizeObserver(sync);
    resize.observe(document.body);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", sync);
    };
  }, []);

  const navigation = links.map(([id, label]) => (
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
          <UserRound size={18} strokeWidth={1.8} aria-hidden />
          Entrar
        </>
      )}
    </Link>
  );

  return (
    <header className={styles.bar} data-scrolled={scrolled}>
      <div className={`landing-wrap ${styles.row}`}>
        <a href="#top" className="landing-brand" aria-label="WebPulse, início">
          WebPulse
        </a>
        <nav aria-label="Principal" className={styles.links}>
          {navigation}
        </nav>
        <div className={styles.actions}>
          {profile}
          <a
            className={styles.talk}
            href={contact}
            target="_blank"
            rel="noopener noreferrer"
          >
            Fale conosco <ArrowUpRight size={18} aria-hidden />
          </a>
          <button
            className={styles.open}
            aria-label="Abrir menu"
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          >
            <Menu size={24} />
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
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
        <div>
          <div className={styles.row}>
            <a className="landing-brand" href="#top">
              WebPulse
            </a>
            <button
              aria-label="Fechar menu"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <nav aria-label="Seções">
            {navigation}
            <a href="#sistemas">Planos por assinatura</a>
            <a href="#contato">Orçamento</a>
          </nav>
          {profile}
        </div>
      </dialog>
    </header>
  );
}
