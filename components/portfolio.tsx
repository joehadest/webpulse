"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Maximize2,
  Volume2,
  X,
} from "lucide-react";
import { LiveSitePreview } from "./ui/live-site-preview";
import { FilmLoop, FilmPlayer } from "./ui/project-film";
import { portfolioProjects, type Project } from "@/lib/projects";
import styles from "./portfolio.module.css";

const slides = portfolioProjects;
const title = (project: Project) => project.title.join(" ");
const media = (project: Project, index: number) =>
  `/projects/showcase/${project.scene}-${index}`;
const picture = (project: Project, index: number) =>
  `${media(project, index)}.webp`;
const ordinal = (n: number) => String(n).padStart(2, "0");

/** The screen that leaves gives way a little while the light covers it. */
const covered: Variants = {
  leave: (way: number) => ({
    x: `${way * -6}%`,
    transition: { duration: way ? 0.78 : 0, ease: [0.45, 0.05, 0.2, 1] },
  }),
};

function useSwipe(step: (delta: number) => void) {
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      swiped.current = false;
      if (!event.isPrimary || event.button !== 0) {
        start.current = null;
        return;
      }
      start.current = event.clientX;
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerCancel() {
      start.current = null;
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      if (start.current === null) return;
      const distance = event.clientX - start.current;
      start.current = null;
      if (Math.abs(distance) < 40) return;
      swiped.current = true;
      step(distance > 0 ? -1 : 1);
    },
    onClickCapture(event: MouseEvent<HTMLElement>) {
      if (swiped.current && event.detail) event.stopPropagation();
    },
  };
}

export function Portfolio() {
  const rail = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLButtonElement>(null);
  const [{ index, direction, turns }, setSlide] = useState({
    index: 0,
    direction: 1,
    turns: 0,
  });
  const [expanded, setExpanded] = useState<number | null>(null);
  const touchedView = useRef(0);
  const project = slides[index];
  const mobileOnly = project.screens.every((s) => s.phone);
  const film = Boolean(project.screens[0].film);
  const reduced = useReducedMotion();
  const transition = {
    duration: reduced ? 0 : 0.54,
    ease: [0.16, 1, 0.3, 1] as const,
  };

  function selectIndex(next: number, dir?: number) {
    setSlide((slide) => {
      const resolved = (next + slides.length) % slides.length;
      if (resolved === slide.index) return slide;
      return {
        index: resolved,
        direction: dir ?? (resolved > slide.index ? 1 : -1),
        turns: slide.turns + 1,
      };
    });
  }

  function step(delta: number) {
    selectIndex(index + delta, delta >= 0 ? 1 : -1);
  }

  const swipe = useSwipe(step);

  useEffect(() => {
    function openProject(event: Event) {
      const scene = (event as CustomEvent<string>).detail;
      const match = slides.findIndex((p) => p.scene === scene);
      if (match >= 0) selectIndex(match, 1);
    }
    window.addEventListener("webpulse:project", openProject);
    return () => window.removeEventListener("webpulse:project", openProject);
  }, []);

  useEffect(() => {
    const track = rail.current;
    if (!track) return;
    const selected = track.children[index] as HTMLElement | undefined;
    if (!selected) return;
    track.scrollTo({
      left:
        selected.offsetLeft - (track.clientWidth - selected.offsetWidth) / 2,
      behavior: reduced ? "instant" : "smooth",
    });
  }, [index, reduced]);

  // The next project has to be there already when the light passes.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        for (const delta of [1, slides.length - 1]) {
          const neighbor = slides[(index + delta) % slides.length];
          neighbor.screens.forEach((_, i) => {
            if (i && neighbor.screens[0].film) return;
            const image = document.createElement("img");
            image.src = picture(neighbor, i);
            image.decode().catch(() => {});
          });
        }
      },
      { rootMargin: "20% 0px" },
    );
    near.observe(stage);
    return () => near.disconnect();
  }, [index]);

  function onStagePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    el.style.setProperty("--rx", `${(-ny * 2.4).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(nx * 3.1).toFixed(2)}deg`);
    el.style.setProperty("--px", `${(nx * -8).toFixed(2)}px`);
    el.style.setProperty("--py", `${(ny * -6).toFixed(2)}px`);
    el.style.setProperty("--gx", `${(50 + nx * 38).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(50 + ny * 38).toFixed(1)}%`);
  }

  function resetStagePointer() {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--px", "0px");
    el.style.setProperty("--py", "0px");
    el.style.setProperty("--gx", "50%");
    el.style.setProperty("--gy", "18%");
  }

  return (
    <section
      id="portfolio"
      className={`landing-section ${styles.portfolio}`}
      aria-labelledby="work-title"
      aria-roledescription="carrossel"
    >
      <div
        className="landing-wrap"
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          const delta =
            event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
          if (!delta) return;
          event.preventDefault();
          step(delta);
          if (rail.current?.contains(event.target as Node)) {
            const next = (index + delta + slides.length) % slides.length;
            (rail.current.children[next] as HTMLElement).focus({
              preventScroll: true,
            });
          }
        }}
      >
        <div className={styles.heading}>
          <div>
            <p className="landing-label">Portfólio</p>
            <h2 id="work-title" className="landing-heading">
              Projetos no ar<span>.</span>
            </h2>
          </div>
          <div className={styles.controls}>
            <span aria-hidden>
              <b>{ordinal(index + 1)}</b> / {ordinal(slides.length)}
            </span>
            <button aria-label="Projeto anterior" onClick={() => step(-1)}>
              <ArrowLeft aria-hidden />
            </button>
            <button aria-label="Próximo projeto" onClick={() => step(1)}>
              <ArrowRight aria-hidden />
            </button>
          </div>
        </div>
        <article className={styles.showcase}>
          <button
            ref={stageRef}
            className={styles.stage}
            style={{ "--halo": `${project.accent}42` } as CSSProperties}
            aria-label={
              film
                ? `Assistir ao vídeo de ${title(project)} com som`
                : `Ampliar telas de ${title(project)}`
            }
            onPointerMove={onStagePointerMove}
            onPointerLeave={resetStagePointer}
            onPointerDownCapture={(event) => {
              const view = (event.target as Element).closest<HTMLElement>(
                "[data-view]",
              );
              const selected = Number(view?.dataset.view ?? 0);
              touchedView.current = project.screens[selected] ? selected : 0;
            }}
            onClick={(event) =>
              setExpanded(event.detail ? touchedView.current : 0)
            }
            aria-haspopup="dialog"
            {...swipe}
          >
            {/* The camera reads this edge even while the screens change. */}
            <span
              className={styles.desktop}
              data-screen
              data-hidden={mobileOnly}
              data-film={film}
            >
              <span className={styles.panel}>
                {/* A front of light crosses the screen and leaves the next project behind it. */}
                <AnimatePresence custom={reduced ? 0 : direction}>
                  {!mobileOnly && (
                    <motion.span
                      className={styles.surface}
                      key={turns}
                      data-lit={turns > 0}
                      style={{ "--way": direction } as CSSProperties}
                      initial={false}
                      animate={{ x: 0 }}
                      variants={covered}
                      exit="leave"
                    >
                      <span className={styles.wipe}>
                        <span className={styles.still}>
                          <Image
                            src={picture(project, 0)}
                            width={film ? 1600 : 1560}
                            height={film ? 900 : 975}
                            alt=""
                            unoptimized
                            draggable={false}
                          />
                          {film && (
                            <FilmLoop
                              src={media(project, 0)}
                              held={expanded !== null}
                            />
                          )}
                        </span>
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>
                {turns > 0 && (
                  <span
                    key={turns}
                    className={styles.beam}
                    style={
                      {
                        "--way": direction,
                        "--glow": `${project.accent}80`,
                        "--haze": `${project.accent}2e`,
                      } as CSSProperties
                    }
                  />
                )}
              </span>
            </span>
            <AnimatePresence initial={false} custom={direction}>
              <motion.span
                className={styles.phones}
                data-trio={mobileOnly}
                key={project.scene}
                initial={{
                  opacity: 0,
                  y: reduced ? 0 : "14%",
                  x: reduced ? 0 : `${direction * 7}%`,
                }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                exit={{
                  opacity: 0,
                  y: reduced ? 0 : "-5%",
                  x: reduced ? 0 : `${direction * -5}%`,
                  transition: { duration: reduced ? 0 : 0.2 },
                }}
                transition={{ ...transition, delay: reduced ? 0 : 0.04 }}
              >
                {project.screens.map(
                  (screen, i) =>
                    screen.phone &&
                    !film && (
                      <span
                        key={screen.label}
                        className={styles.phone}
                        data-view={i}
                      >
                        <Image
                          src={picture(project, i)}
                          width={624}
                          height={1350}
                          alt=""
                          unoptimized
                          draggable={false}
                        />
                      </span>
                    ),
                )}
              </motion.span>
            </AnimatePresence>
            <span className={styles.expand} data-film={film}>
              {film ? (
                <>
                  <Volume2 size={17} aria-hidden />
                  <span>Ver com som</span>
                </>
              ) : (
                <Maximize2 size={17} aria-hidden />
              )}
            </span>
          </button>
          <div className={styles.details}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={project.scene}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reduced
                    ? undefined
                    : { opacity: 0, y: -8, transition: { duration: 0.16 } }
                }
                transition={{ duration: reduced ? 0 : 0.36, ease: [0.16, 1, 0.3, 1] }}
              >
                <div aria-live="polite" aria-atomic="true">
                  <p className={styles.kind}>{project.kind}</p>
                  <h3>
                    <span>{title(project)}</span>
                    <span className="sr-only">
                      , projeto {index + 1} de {slides.length}
                    </span>
                  </h3>
                </div>
                <p className={styles.description}>{project.description}</p>
                <ul className={styles.tags} aria-label="Tecnologias">
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <div className={styles.actions}>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visitar site de ${title(project)}`}
                  >
                    Visitar site <ArrowUpRight size={18} aria-hidden />
                  </a>
                  {project.featured && (
                    <LiveSitePreview
                      title={title(project)}
                      url={project.url}
                    />
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div
            className={styles.rail}
            ref={rail}
            role="group"
            aria-label="Escolher projeto"
          >
            {slides.map((p, i) => (
              <button
                key={p.scene}
                aria-label={title(p)}
                title={title(p)}
                aria-pressed={index === i}
                tabIndex={index === i ? 0 : -1}
                onClick={() => selectIndex(i)}
              >
                <Image
                  src={`/projects/showcase/${p.scene}-thumb.webp`}
                  width={168}
                  height={104}
                  alt=""
                  unoptimized
                  draggable={false}
                />
              </button>
            ))}
          </div>
        </article>
      </div>
      {expanded !== null && (
        <Gallery
          project={project}
          initial={expanded}
          close={() => setExpanded(null)}
        />
      )}
    </section>
  );
}

function Gallery({
  project,
  initial,
  close,
}: {
  project: Project;
  initial: number;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(initial);
  const screen = project.screens[selected];
  function step(delta: number) {
    const total = project.screens.length;
    setSelected((i) => (i + total + delta) % total);
  }
  const swipe = useSwipe(step);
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
        if (e.target instanceof HTMLVideoElement) return; // as setas avançam o vídeo
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div>
        <header>
          <a href={project.url} target="_blank" rel="noopener noreferrer">
            {title(project)} <ArrowUpRight aria-hidden size={18} />
          </a>
          <button
            aria-label="Fechar galeria"
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden />
          </button>
        </header>
        <div
          className={styles.fullScreen}
          data-film={Boolean(screen.film)}
          aria-live="polite"
          {...(screen.film ? {} : swipe)}
        >
          {screen.film ? (
            <FilmPlayer
              src={media(project, selected)}
              label={`Vídeo de ${title(project)}`}
            />
          ) : (
            <Image
              key={selected}
              src={picture(project, selected)}
              alt={screen.label}
              width={screen.phone ? 624 : 1560}
              height={screen.phone ? 1350 : 975}
              unoptimized
              loading="eager"
              draggable={false}
            />
          )}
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
