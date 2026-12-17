"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { ChevronLeft, ChevronRight, Figma, Pause, Play } from "lucide-react";

const ITEM_COUNT = 6;
const MIN_REPEATS = 3;
const INITIAL_REPEATS = 5;
const DESKTOP_MIN_SPEED = 42;
const DESKTOP_MAX_SPEED = 64;
const MOBILE_SPEED = 34;
const DRAG_THRESHOLD = 5;
const MAX_INERTIA = 1400;

function wrapOffset(value: number, width: number) {
  if (width <= 0) return 0;
  return ((value % width) + width) % width;
}

function TechItems() {
  return (
    <>
      <li
        className="stack-next"
        aria-label="Next.js"
        style={{ "--i": 0 } as CSSProperties}
      >
        <svg viewBox="0 0 134 28" aria-hidden>
          <path
            fill="currentColor"
            d="M0 0h5l19 27h-5L4 6v21H0zm18 0h4v18l-4-6zm11 0h21v4H29zm0 11.5h19v4H29zM29 23h21v4H29zM54 0h5l9 11 9-11h5L71 13.5 82 27h-5l-9-11-9 11h-5l11-13.5zM84 0h25v4H98.5v23h-4V4H84z"
          />
          <text
            x="104"
            y="27"
            fontSize="17"
            fontWeight="700"
            fill="currentColor"
          >
            .js
          </text>
        </svg>
      </li>
      <li className="stack-react" style={{ "--i": 1 } as CSSProperties}>
        <svg viewBox="-12 -11 24 22" aria-hidden>
          <circle r="2" fill="currentColor" />
          {[0, 60, 120].map((angle) => (
            <ellipse
              key={angle}
              rx="11"
              ry="4.25"
              stroke="currentColor"
              fill="none"
              transform={`rotate(${angle})`}
            />
          ))}
        </svg>
        React
      </li>
      <li className="stack-ts" style={{ "--i": 2 } as CSSProperties}>
        <b aria-hidden>TS</b>TypeScript
      </li>
      <li className="stack-supa" style={{ "--i": 3 } as CSSProperties}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M13.2 1.8c0-1.5-1.7-2-2.6-.8L.7 13.6c-.8 1-.1 2.4 1.1 2.4h10.7l.7-14.2Z" />
          <path
            opacity=".8"
            d="M11 22.2c-.1 1.5 1.6 2 2.5.9l9.9-12.7c.8-1 .1-2.4-1.1-2.4H11.6L11 22.2Z"
          />
        </svg>
        supabase
      </li>
      <li className="stack-vercel" style={{ "--i": 4 } as CSSProperties}>
        <svg viewBox="0 0 32 28" fill="currentColor" aria-hidden>
          <path d="M16 0 32 28H0Z" />
        </svg>
        Vercel
      </li>
      <li className="stack-figma" style={{ "--i": 5 } as CSSProperties}>
        <Figma aria-hidden />
        Figma
      </li>
    </>
  );
}

export function TechCarousel() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLUListElement>(null);

  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [repeatCount, setRepeatCount] = useState(INITIAL_REPEATS);

  const stateRef = useRef({
    offset: 0,
    loopWidth: 0,
    speed: 0,
    inertia: 0,
    nudge: 0,
    hovered: false,
    focused: false,
    visible: true,
    reduced: false,
    paused: false,
    userOverride: null as boolean | null,
    dragging: false,
    pointerId: -1,
    captured: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    frame: 0,
    lastTick: 0,
  });

  const applyTransform = useCallback(() => {
    const track = trackRef.current;
    const s = stateRef.current;
    if (!track) return;
    s.offset = wrapOffset(s.offset, s.loopWidth);
    track.style.transform = `translate3d(${-s.offset.toFixed(2)}px, 0, 0)`;
  }, []);

  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    const viewport = viewportRef.current;
    const setEl = setRef.current;
    if (!viewport || !setEl) return;

    const s = stateRef.current;
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const landing = viewport.closest<HTMLElement>(".landing");
    const motionToggle =
      landing?.querySelector<HTMLButtonElement>(".motion-toggle") ?? null;

    function syncPreference() {
      s.reduced = reducedQuery.matches;
      const globalPaused = Boolean(motionToggle?.hasAttribute("data-paused"));
      const nextPaused =
        s.userOverride !== null ? s.userOverride : s.reduced || globalPaused;
      s.paused = nextPaused;
      setPaused(nextPaused);
      wake();
    }

    function measure() {
      const width = setEl?.getBoundingClientRect().width ?? 0;
      const viewWidth = viewport?.getBoundingClientRect().width ?? 0;
      if (width > 0) {
        s.loopWidth = width;
        if (viewWidth > 0) {
          const needed = Math.max(
            MIN_REPEATS,
            Math.ceil(viewWidth / width) + 2,
          );
          setRepeatCount((current) => (current === needed ? current : needed));
        }
        applyTransform();
      }
    }

    function tick(now: number) {
      s.frame = 0;
      if (!s.visible || document.hidden || s.loopWidth <= 0) {
        s.lastTick = 0;
        return;
      }

      const dt = s.lastTick
        ? Math.min(0.064, Math.max(0.004, (now - s.lastTick) * 0.001))
        : 0.016;
      s.lastTick = now;

      const autoPlay =
        !s.paused && !s.hovered && !s.focused && !s.dragging;
      const cruise =
        window.innerWidth <= 800
          ? MOBILE_SPEED
          : Math.min(
              DESKTOP_MAX_SPEED,
              Math.max(DESKTOP_MIN_SPEED, window.innerWidth * 0.022),
            );
      const targetSpeed = autoPlay ? cruise : 0;

      s.speed += (targetSpeed - s.speed) * (1 - Math.exp(-dt * 7.5));
      if (!autoPlay && Math.abs(s.speed) < 0.15) s.speed = 0;

      if (!s.dragging) {
        if (s.speed !== 0) {
          s.offset += s.speed * dt;
        }

        if (Math.abs(s.inertia) >= 0.5) {
          s.offset += s.inertia * dt;
          s.inertia *= Math.exp(-dt * 5.2);
        } else {
          s.inertia = 0;
        }

        if (Math.abs(s.nudge) >= 0.25) {
          const step = s.nudge * (1 - Math.exp(-dt * 10));
          s.offset += step;
          s.nudge -= step;
        } else if (s.nudge !== 0) {
          s.offset += s.nudge;
          s.nudge = 0;
        }

        applyTransform();
      }

      const active =
        autoPlay ||
        s.dragging ||
        s.speed !== 0 ||
        s.inertia !== 0 ||
        s.nudge !== 0;

      if (active) {
        s.frame = requestAnimationFrame(tick);
      } else {
        s.lastTick = 0;
      }
    }

    function wake() {
      if (s.frame || !s.visible || document.hidden) return;
      s.lastTick = 0;
      s.frame = requestAnimationFrame(tick);
    }

    wakeRef.current = wake;

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(setEl);
    resizeObserver.observe(viewport);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        s.visible = entries.some((entry) => entry.isIntersecting);
        if (s.visible) {
          measure();
          wake();
        } else if (s.frame) {
          cancelAnimationFrame(s.frame);
          s.frame = 0;
          s.lastTick = 0;
        }
      },
      { rootMargin: "120px 0px" },
    );
    intersectionObserver.observe(viewport);

    const toggleObserver = motionToggle
      ? new MutationObserver(() => {
          s.userOverride = null;
          syncPreference();
        })
      : null;
    toggleObserver?.observe(motionToggle!, {
      attributes: true,
      attributeFilter: ["data-paused"],
    });

    function onVisibilityChange() {
      if (document.hidden) {
        if (s.frame) {
          cancelAnimationFrame(s.frame);
          s.frame = 0;
        }
        s.lastTick = 0;
      } else {
        wake();
      }
    }

    function onReducedChange() {
      s.userOverride = null;
      syncPreference();
    }

    function onWheel(event: WheelEvent) {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      if (Math.abs(event.deltaX) < 1 || s.loopWidth <= 0) return;
      event.preventDefault();
      s.inertia = 0;
      s.nudge = 0;
      s.offset += event.deltaX;
      applyTransform();
      wake();
    }

    viewport.addEventListener("wheel", onWheel, { passive: false });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedQuery.addEventListener("change", onReducedChange);
    void document.fonts?.ready.then(measure);

    measure();
    syncPreference();

    return () => {
      if (s.frame) cancelAnimationFrame(s.frame);
      s.frame = 0;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      toggleObserver?.disconnect();
      viewport.removeEventListener("wheel", onWheel);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedQuery.removeEventListener("change", onReducedChange);
    };
  }, [applyTransform]);

  const stepBy = useCallback(
    (direction: -1 | 1) => {
      const s = stateRef.current;
      if (s.loopWidth <= 0) return;
      const stride = s.loopWidth / ITEM_COUNT;
      s.inertia = 0;

      if (s.reduced) {
        s.nudge = 0;
        s.offset += direction * stride;
        applyTransform();
        return;
      }

      s.nudge += direction * stride;
      wakeRef.current();
    },
    [applyTransform],
  );

  const togglePause = useCallback(() => {
    const s = stateRef.current;
    const next = !s.paused;
    s.userOverride = next;
    s.paused = next;
    setPaused(next);
    wakeRef.current();
  }, []);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const s = stateRef.current;
    s.pointerId = event.pointerId;
    s.captured = false;
    s.dragging = false;
    s.startX = event.clientX;
    s.startY = event.clientY;
    s.lastX = event.clientX;
    s.lastTime = performance.now();
    s.inertia = 0;
    s.nudge = 0;
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const s = stateRef.current;
    if (s.pointerId !== event.pointerId) return;

    const totalX = event.clientX - s.startX;
    const totalY = event.clientY - s.startY;

    if (!s.captured) {
      if (
        Math.abs(totalX) < DRAG_THRESHOLD &&
        Math.abs(totalY) < DRAG_THRESHOLD
      ) {
        return;
      }
      if (Math.abs(totalY) > Math.abs(totalX)) {
        s.pointerId = -1;
        return;
      }
      event.currentTarget.setPointerCapture(event.pointerId);
      s.captured = true;
      s.dragging = true;
      s.speed = 0;
      setDragging(true);
    }

    const now = performance.now();
    const dx = event.clientX - s.lastX;
    const dt = Math.max(0.004, (now - s.lastTime) * 0.001);

    s.offset -= dx;
    const velocity = Math.max(
      -MAX_INERTIA,
      Math.min(MAX_INERTIA, -dx / dt),
    );
    s.inertia = s.inertia * 0.6 + velocity * 0.4;
    s.lastX = event.clientX;
    s.lastTime = now;

    applyTransform();
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const s = stateRef.current;
    if (s.pointerId !== event.pointerId) return;

    if (s.captured && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const wasDragging = s.dragging;
    s.pointerId = -1;
    s.captured = false;
    s.dragging = false;

    if (wasDragging) {
      setDragging(false);
      if (s.reduced || performance.now() - s.lastTime > 90) {
        s.inertia = 0;
      }
      wakeRef.current();
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepBy(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepBy(1);
    }
  }

  return (
    <>
      <div
        ref={viewportRef}
        className="tech-carousel-viewport"
        role="region"
        aria-roledescription="carrossel"
        aria-label="Tecnologias que usamos"
        tabIndex={0}
        data-dragging={dragging || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={(event) => {
          if (event.pointerType !== "mouse") return;
          stateRef.current.hovered = true;
          wakeRef.current();
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "mouse") return;
          stateRef.current.hovered = false;
          wakeRef.current();
        }}
        onFocus={(event) => {
          if (!event.currentTarget.matches(":focus-visible")) return;
          stateRef.current.focused = true;
          wakeRef.current();
        }}
        onBlur={() => {
          stateRef.current.focused = false;
          wakeRef.current();
        }}
        onKeyDown={onKeyDown}
      >
        <div ref={trackRef} className="tech-carousel-track">
          <ul ref={setRef} className="tech-carousel-set">
            <TechItems />
          </ul>
          {Array.from({ length: repeatCount - 1 }, (_, cloneIndex) => (
            <ul
              key={cloneIndex}
              className="tech-carousel-set tech-carousel-clone"
              aria-hidden="true"
            >
              <TechItems />
            </ul>
          ))}
        </div>
      </div>

      <div
        className="tech-carousel-controls"
        role="group"
        aria-label="Controles do carrossel de tecnologias"
      >
        <button
          type="button"
          aria-label="Tecnologia anterior"
          onClick={() => stepBy(-1)}
        >
          <ChevronLeft size={16} aria-hidden />
        </button>
        <button
          type="button"
          aria-label={paused ? "Retomar carrossel" : "Pausar carrossel"}
          aria-pressed={paused}
          onClick={togglePause}
        >
          {paused ? (
            <Play size={14} fill="currentColor" aria-hidden />
          ) : (
            <Pause size={14} fill="currentColor" aria-hidden />
          )}
        </button>
        <button
          type="button"
          aria-label="Próxima tecnologia"
          onClick={() => stepBy(1)}
        >
          <ChevronRight size={16} aria-hidden />
        </button>
      </div>
    </>
  );
}
