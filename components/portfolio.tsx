"use client";

import Image from "next/image";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Plus,
  Maximize2,
} from "lucide-react";
import { LiveSitePreview } from "./ui/live-site-preview";
import { Chapter, Sculpture } from "./chapter";
import { projects, type Project } from "@/lib/projects";
import styles from "./portfolio.module.css";

const slides = [...projects].sort(
  (a, b) => Number(!!b.featured) - Number(!!a.featured),
);
const wrap = (value: number) => (value + slides.length) % slides.length;
const number = (value: number) => String(value).padStart(2, "0");
const title = (project: Project) => project.title.join(" ");
const picture = (project: Project, index: number | "thumb") =>
  `/projects/showcase/${project.scene}-${index}.webp`;
const tint = (project: Project) =>
  ({ "--tone": project.accent }) as CSSProperties;

function Presentation({
  project,
  leaving,
}: {
  project: Project;
  leaving: boolean;
}) {
  return (
    <div
      className={styles.scene}
      data-scene={project.scene}
      data-leaving={leaving}
      style={tint(project)}
      aria-hidden
    >
      <div className={styles.set}>
        <div className={styles.dressing} />
        <div className={styles.detail} />
        {project.screens.map((screen, i) => (
          <div
            key={screen.label}
            className={styles.device}
            data-device={screen.phone ? "phone" : "desktop"}
            data-layer={i}
          >
            <Image
              src={picture(project, i)}
              width={screen.phone ? 624 : 1560}
              height={screen.phone ? 1350 : 975}
              alt=""
              unoptimized
              draggable={false}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Portfolio() {
  const [{ index, previous, direction }, setSlide] = useState({
    index: 0,
    previous: -1,
    direction: 1,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<Project | null>(null);
  const target = useRef(0);
  const sequence = useRef(0);
  const expandButton = useRef<HTMLButtonElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const section = useRef<HTMLElement>(null);
  const current = slides[index];

  // Only decode the requested slides. A later choice always supersedes a slow download.
  async function select(next: number, dir: number) {
    const request = ++sequence.current;
    target.current = next;
    setError("");
    if (next === index) {
      setBusy(false);
      return;
    }
    setBusy(true);
    try {
      await Promise.all(
        slides[next].screens.map(async (_, i) => {
          const asset = new window.Image();
          asset.src = picture(slides[next], i);
          await asset.decode();
        }),
      );
      if (request !== sequence.current) return;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      setSlide({ index: next, previous: reduced ? -1 : index, direction: dir });
    } catch {
      if (request !== sequence.current) return;
      target.current = index;
      setError("Não foi possível carregar a apresentação. Tente novamente.");
    } finally {
      if (request === sequence.current) setBusy(false);
    }
  }
  const openProject = useEffectEvent((event: Event) => {
    const next = slides.findIndex(
      (project) => project.scene === (event as CustomEvent<string>).detail,
    );
    if (next >= 0) void select(next, next > index ? 1 : -1);
  });
  useEffect(() => {
    const open = (event: Event) => openProject(event);
    window.addEventListener("webpulse:project", open);
    return () => window.removeEventListener("webpulse:project", open);
  }, []);
  function step(delta: number) {
    void select(wrap(target.current + delta), delta);
  }
  function keys(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    }
  }
  useEffect(() => {
    if (previous < 0) return;
    const timer = setTimeout(
      () => setSlide((s) => ({ ...s, previous: -1 })),
      800,
    );
    return () => clearTimeout(timer);
  }, [previous, index]);

  return (
    <section
      ref={section}
      id="portfolio"
      className={`wp-section ${styles.portfolio}`}
      aria-roledescription="carrossel"
      aria-label="Projetos da WebPulse"
      style={tint(current)}
      data-back={direction < 0}
    >
      <div className="wp-wrap">
        <div className={`wp-row ${styles.heading}`}>
          <Chapter label="Portfólio">Projetos em uso.</Chapter>
          <Sculpture pose="work" />
        </div>
        <div className={styles.showcase} onKeyDown={keys}>
          <div
            className={styles.stage}
            aria-busy={busy}
            onTouchStart={(event) => {
              const t = event.touches[0];
              gesture.current =
                event.touches.length === 1
                  ? { x: t.clientX, y: t.clientY }
                  : null;
            }}
            onTouchEnd={(event) => {
              if (!gesture.current) return;
              const t = event.changedTouches[0];
              const dx = t.clientX - gesture.current.x,
                dy = t.clientY - gesture.current.y;
              gesture.current = null;
              if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                step(dx < 0 ? 1 : -1);
              }
            }}
            onTouchCancel={() => {
              gesture.current = null;
            }}
          >
            {previous >= 0 && (
              <Presentation key={previous} project={slides[previous]} leaving />
            )}
            <Presentation key={index} project={current} leaving={false} />
            <button
              className={styles.expand}
              ref={expandButton}
              onClick={() => setExpanded(current)}
              aria-label={`Ampliar telas de ${title(current)}`}
              aria-haspopup="dialog"
            >
              <span>
                <Maximize2 size={16} />
              </span>
            </button>
          </div>
          <div className={styles.copy} aria-live="polite" aria-atomic="true">
            <div key={index} className={styles.information}>
              <p className={styles.kind}>{current.kind}</p>
              <h3>{title(current)}</h3>
              <p className={styles.challenge}>{current.challenge}</p>
              <p className={styles.description}>{current.description}</p>
              <ul className={styles.tags} aria-label="Tecnologias">
                {current.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </div>
            <div className={styles.links}>
              <a
                className="wp-link"
                href={current.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visitar site <ArrowUpRight size={18} />
              </a>
              {current.featured && (
                <LiveSitePreview title={title(current)} url={current.url} />
              )}
              <a className={styles.quoteLink} href="#contato">
                Orçamento <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
          <div className={styles.nav}>
            <div
              className={styles.film}
              role="group"
              aria-label="Escolher projeto"
            >
              {slides.map((project, i) => (
                <button
                  key={project.scene}
                  aria-label={`Mostrar ${title(project)}`}
                  title={title(project)}
                  aria-pressed={index === i}
                  style={tint(project)}
                  onClick={() => void select(i, i > index ? 1 : -1)}
                >
                  <Image
                    src={picture(project, "thumb")}
                    alt=""
                    width={168}
                    height={104}
                    unoptimized
                  />
                </button>
              ))}
            </div>
            <div className={styles.controls}>
              <span className={styles.count}>
                {number(index + 1)} <span>/ {number(slides.length)}</span>
              </span>
              <button aria-label="Projeto anterior" onClick={() => step(-1)}>
                <ArrowLeft size={20} />
              </button>
              <button aria-label="Próximo projeto" onClick={() => step(1)}>
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
          {error && <p role="alert">{error}</p>}
        </div>
        <details className="wp-directory">
          <summary>
            Ver todos os projetos ({slides.length}) <Plus />
          </summary>
          {slides.map((p, i) => (
            <div className={styles.entry} key={p.url}>
              <button
                type="button"
                onClick={() => {
                  void select(i, i > index ? 1 : -1);
                  expandButton.current?.focus({ preventScroll: true });
                  section.current?.scrollIntoView();
                }}
              >
                <strong>{title(p)}</strong>
                <span>{p.description}</span>
                <small>{p.tags.join(" / ")}</small>
              </button>
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visitar site de ${title(p)}`}
              >
                <ArrowUpRight size={20} />
              </a>
            </div>
          ))}
        </details>
      </div>
      {expanded && (
        <Gallery project={expanded} close={() => setExpanded(null)} />
      )}
    </section>
  );
}

// View unwarped captures, even on devices that cannot run an embedded website.
function Gallery({ project, close }: { project: Project; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const screen = project.screens[selected];
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      className={styles.gallery}
      ref={dialog}
      onClose={close}
      aria-label={`Telas de ${title(project)}`}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current?.close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          setSelected(
            (v) =>
              (v + project.screens.length + (e.key === "ArrowRight" ? 1 : -1)) %
              project.screens.length,
          );
        }
      }}
    >
      <div>
        <header>
          <strong>{title(project)}</strong>
          <button
            aria-label="Fechar galeria"
            onClick={() => dialog.current?.close()}
          >
            <Plus size={26} className="rotate-45" />
          </button>
        </header>
        <div className={styles.fullScreen} aria-live="polite">
          <Image
            key={selected}
            src={picture(project, selected)}
            alt={screen.label}
            width={screen.phone ? 624 : 1560}
            height={screen.phone ? 1350 : 975}
            unoptimized
            loading="eager"
          />
        </div>
        <div className={styles.options}>
          {project.screens.map((s, i) => (
            <button
              key={s.label}
              aria-pressed={selected === i}
              onClick={() => setSelected(i)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
