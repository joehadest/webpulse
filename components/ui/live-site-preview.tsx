"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  MousePointer2,
  X,
  Monitor,
  Smartphone,
} from "lucide-react";
import styles from "../portfolio.module.css";

type PreviewProps = { title: string; url: string };

export function LiveSitePreview({ title, url }: PreviewProps) {
  const [phone, setPhone] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"idle" | "loading" | "live" | "failed">(
    "idle",
  );

  useEffect(() => {
    if (mode !== "loading") return;
    const timer = window.setTimeout(() => setMode("failed"), 12000);
    return () => window.clearTimeout(timer);
  }, [mode]);

  return (
    <>
      <button
        className={styles.liveButton}
        aria-haspopup="dialog"
        onClick={() => {
          const nav = navigator as Navigator & {
            connection?: { saveData?: boolean };
          };
          if (nav.connection?.saveData) {
            window.open(url, "_blank", "noopener,noreferrer");
            return;
          }
          setMode("loading");
          dialog.current?.showModal();
        }}
      >
        <MousePointer2 size={16} /> Navegar na prévia
      </button>
      <dialog
        ref={dialog}
        className={styles.gallery}
        aria-label={title}
        onKeyDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
        onClose={() => {
          setMode("idle");
          setPhone(false);
        }}
      >
        <div>
          <header className={styles.previewBar}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {title} <ArrowUpRight size={18} />
            </a>
            <div
              className={styles.viewports}
              role="group"
              aria-label="Formato da prévia"
            >
              <button aria-pressed={!phone} onClick={() => setPhone(false)}>
                <Monitor size={16} />
                Computador
              </button>
              <button aria-pressed={phone} onClick={() => setPhone(true)}>
                <Smartphone size={16} />
                Celular
              </button>
            </div>
            <button
              aria-label="Fechar prévia"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </header>
          <div className={styles.liveFrame} data-phone={phone}>
            {mode === "loading" && <p role="status">Carregando prévia…</p>}
            {mode === "failed" && (
              <a href={url} target="_blank" rel="noopener noreferrer">
                Prévia indisponível. Abrir site <ArrowUpRight size={16} />
              </a>
            )}
            {(mode === "loading" || mode === "live") && (
              <iframe
                title={`Prévia ao vivo de ${title}`}
                src={url}
                referrerPolicy="no-referrer-when-downgrade"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                onLoad={() => setMode("live")}
                onError={() => setMode("failed")}
                style={{ opacity: mode === "live" ? 1 : 0 }}
              />
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
