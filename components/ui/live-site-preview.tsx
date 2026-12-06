"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, MousePointer2, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/projects";

const FRAME_WIDTH = 1280;
const FRAME_HEIGHT = 800;
const EMBED_QUERY = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";

interface LiveSitePreviewProps extends Pick<Project, "url" | "poster" | "presentation" | "accent"> {
  title: string;
  className?: string;
}

export function LiveSitePreview({
  url,
  title,
  poster,
  presentation,
  accent,
  className,
}: LiveSitePreviewProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const viewportId = useId();
  const [canEmbed, setCanEmbed] = useState(false);
  const [mode, setMode] = useState<"cover" | "loading" | "live" | "failed">("cover");
  const [scale, setScale] = useState(1);
  const showingFrame = canEmbed && (mode === "loading" || mode === "live");

  useEffect(() => {
    const query = window.matchMedia(EMBED_QUERY);
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const sync = () => {
      const enabled = query.matches && !nav.connection?.saveData;
      setCanEmbed(enabled);
      if (!enabled) setMode("cover");
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!canEmbed || !viewportRef.current) return;
    const viewport = viewportRef.current;
    const resize = () => setScale(viewport.clientWidth / FRAME_WIDTH);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [canEmbed]);

  useEffect(() => {
    if (mode !== "loading") return;
    const timer = window.setTimeout(() => setMode("failed"), 12_000);
    return () => window.clearTimeout(timer);
  }, [mode]);

  const actionClass = "inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-xs font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

  return (
    <div className={cn("project-preview", className)} style={{ "--project-accent": accent } as CSSProperties}>
      <div ref={viewportRef} id={viewportId} className="project-preview-stage">
        {poster && (
          <div
            className={presentation ? "project-presentation" : "absolute inset-0"}
            style={presentation ? { backgroundImage: `linear-gradient(130deg, #12111355, #10040599), url("${presentation.backdrop}")` } : undefined}
          >
            <div className={presentation ? "project-presentation-desktop" : "h-full"}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={poster} alt={`Página inicial de ${title} no computador`} loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
            </div>
            {presentation && (
              <div className="project-presentation-phone">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={presentation.phone} alt={`Versão para celular de ${title}`} width={780} height={1688} loading="lazy" decoding="async" />
              </div>
            )}
          </div>
        )}
        {showingFrame && (
          <iframe
            title={`Prévia ao vivo de ${title}`}
            src={url}
            referrerPolicy="no-referrer-when-downgrade"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            onLoad={() => setMode("live")}
            onError={() => setMode("failed")}
            tabIndex={mode === "live" ? 0 : -1}
            className={cn("absolute inset-0 origin-top-left border-0 bg-white", mode === "live" ? "opacity-100" : "pointer-events-none opacity-0")}
            style={{ width: FRAME_WIDTH, height: FRAME_HEIGHT, transform: `scale(${scale})` }}
          />
        )}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#141315] px-3 sm:px-4">
        <span className="mono flex min-w-0 items-center gap-2 text-[11px] text-white/70">
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--project-accent)]" />
          <span className="truncate">{new URL(url).hostname.replace(/^www\./, "")}</span>
        </span>
        {canEmbed && mode !== "failed" ? (
          <button
            type="button"
            aria-controls={viewportId}
            className={actionClass}
            onClick={() => setMode(showingFrame ? "cover" : "loading")}
          >
            {showingFrame ? <Undo2 size={14} aria-hidden /> : <MousePointer2 size={14} aria-hidden />}
            {showingFrame ? "Voltar à apresentação" : "Navegar na prévia"}
          </button>
        ) : (
          <a href={url} target="_blank" rel="noopener noreferrer" className={actionClass}>
            Abrir site <ArrowUpRight size={14} aria-hidden />
          </a>
        )}
      </div>
      <p role="status" className={mode === "failed" || mode === "loading" ? "px-4 py-2 text-xs text-white/75" : "sr-only"}>
        {mode === "loading" && "Carregando a prévia…"}
        {mode === "failed" && "A prévia está indisponível. Use Abrir site para acessar o projeto."}
        {mode === "live" && "Prévia carregada."}
      </p>
    </div>
  );
}
