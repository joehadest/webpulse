"use client";

import { useEffect, useRef } from "react";
import { makeTimeline, mix } from "./pulse-timeline";
import type { createPulse } from "./pulse-renderer";

type Studio = Awaited<ReturnType<typeof createPulse>>;

export function PulseScene() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const stage = el?.parentElement;
    const root = stage?.closest<HTMLElement>(".landing");
    if (!el || !stage || !root) return;

    const button = root.querySelector<HTMLButtonElement>(".motion-toggle");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = matchMedia("(pointer: coarse)");
    const nav = navigator as Navigator & {
      connection?: { saveData: boolean };
      deviceMemory?: number;
    };
    const small =
      innerWidth <= 800 ||
      (nav.deviceMemory ?? 8) <= 4 ||
      navigator.hardwareConcurrency <= 4;

    let studio: Studio | undefined,
      dead = false,
      loading = false,
      paused = false,
      dialog = false,
      live = false,
      wasHidden = false,
      dirty = false;
    let frame = 0,
      measureFrame = 0,
      orientTimer = 0,
      last = 0,
      clock = 0,
      slow = 0,
      scale = 1,
      previousY = -1,
      renderY = -1,
      velocity = 0,
      settle = 0;
    let lastOpacity = "";
    let lastWinWidth = innerWidth,
      lastWinHeight = innerHeight,
      lastCanvasW = el.clientWidth,
      lastCanvasH = el.clientHeight;
    let x = 0,
      y = 0,
      px = 0,
      py = 0;
    let timeline: ReturnType<typeof makeTimeline> | undefined;
    let take: ReturnType<ReturnType<typeof makeTimeline>> | undefined;
    const observedHeights = new WeakMap<Element, number>();

    const allowsMotion = () =>
      !dead && !reduced.matches && !nav.connection?.saveData;
    const available = () => allowsMotion() && !paused;

    function setStageOpacity(intensity: number) {
      const next = intensity.toFixed(3);
      if (next !== lastOpacity) {
        lastOpacity = next;
        stage!.style.opacity = next;
      }
    }

    function markLive() {
      if (!live) {
        live = true;
        root!.classList.add("pulse-live");
      }
    }

    function wake() {
      if (studio && !frame && available() && !dialog && !document.hidden)
        frame = requestAnimationFrame(draw);
    }

    function measure(forceRender = false) {
      if (!studio || dead || !el || !root) return;
      timeline = makeTimeline(root, el);
      dirty = true;
      if (forceRender && available() && !dialog && !document.hidden) {
        const currentY = Math.max(0, scrollY);
        renderY = currentY;
        previousY = currentY;
        take = timeline(renderY);
        dirty = false;
        setStageOpacity(take.intensity);
        if (take.intensity >= 0.008) {
          wasHidden = false;
          studio.render(take, clock, 0.016, x, y, 0);
          markLive();
        } else {
          wasHidden = true;
        }
      }
      wake();
    }

    function scheduleMeasure(entries: ResizeObserverEntry[]) {
      let changed = false;
      for (const entry of entries) {
        const nextH = entry.contentRect.height;
        const prevH = observedHeights.get(entry.target);
        if (prevH === undefined) {
          observedHeights.set(entry.target, nextH);
        } else if (Math.abs(nextH - prevH) > 1) {
          observedHeights.set(entry.target, nextH);
          changed = true;
        }
      }
      if (!changed || measureFrame || dead) return;
      measureFrame = requestAnimationFrame(() => {
        measureFrame = 0;
        measure(false);
      });
    }

    function resize(force = false) {
      if (dead || !el) return;
      const nextWinWidth = innerWidth;
      const nextWinHeight = innerHeight;
      const nextCanvasW = el.clientWidth;
      const nextCanvasH = el.clientHeight;
      const widthChanged =
        Math.abs(nextWinWidth - lastWinWidth) > 1 ||
        Math.abs(nextCanvasW - lastCanvasW) > 1;
      const heightDelta = Math.abs(nextWinHeight - lastWinHeight);

      // On iOS Safari / mobile browsers, showing or hiding the native address
      // bar fires window.resize changing only innerHeight. With .pulse-stage
      // sized to 100lvh, skip reallocating the WebGL framebuffer & rebuilding
      // the timeline unless width changed, orientation changed, or a desktop
      // viewport height genuinely changed.
      if (
        !force &&
        !widthChanged &&
        (coarse.matches || nextCanvasH === lastCanvasH) &&
        (nextCanvasH === lastCanvasH || heightDelta < 220)
      ) {
        return;
      }

      lastWinWidth = nextWinWidth;
      lastWinHeight = nextWinHeight;
      lastCanvasW = nextCanvasW;
      lastCanvasH = nextCanvasH;

      const resized = studio?.resize(scale) ?? false;
      measure(resized);
    }

    function onResize() {
      resize(false);
    }

    function onOrientation() {
      window.clearTimeout(orientTimer);
      orientTimer = window.setTimeout(() => resize(true), 180);
    }

    function draw(now: number) {
      frame = 0;
      if (!available() || dialog || document.hidden || !timeline) return;

      const currentY = Math.max(0, scrollY);
      if (renderY < 0) renderY = currentY;

      const gap = currentY - renderY;
      const chasing = Math.abs(gap) >= 0.5;
      const moving = currentY !== previousY || chasing || dirty;
      const delta = last ? now - last : 16;

      // Run at full refresh rate while scrolling or settling motion blur; ease to ~33fps when idle.
      if (!moving && settle <= 0 && delta < 30) {
        wake();
        return;
      }

      const dt = last ? Math.min(0.085, Math.max(0.004, delta * 0.001)) : 0.016;

      if (moving) {
        let step = 0;
        if (chasing) {
          // Keep match-cut razor-locked to [data-screen]; elsewhere glide smoothly
          // across quantized iOS Safari scroll-IPC frames without stalling or jumping.
          const cutLock = take ? take.cut : 0;
          const follow =
            cutLock > 0.85
              ? 1
              : 1 - Math.exp(-dt * (34 + cutLock * 60));
          step = gap * follow;
          renderY += step;
          if (Math.abs(currentY - renderY) < 0.5) renderY = currentY;
        } else {
          renderY = currentY;
        }
        velocity = mix(velocity, step / dt, 0.35);
        settle = 0.36;
        take = timeline(renderY);
        previousY = currentY;
        dirty = false;
        setStageOpacity(take.intensity);
      } else {
        renderY = currentY;
        velocity *= Math.exp(-dt * 12);
        if (Math.abs(velocity) < 6) velocity = 0;
        settle = Math.max(0, settle - dt);
        if (!take) {
          take = timeline(renderY);
          setStageOpacity(take.intensity);
        }
      }

      if (!studio || !take || take.intensity < 0.008) {
        wasHidden = true;
        velocity = 0;
        last = 0;
        if (Math.abs(currentY - renderY) >= 0.5) {
          renderY = currentY;
          dirty = true;
          wake();
        }
        return;
      }

      if (wasHidden) {
        wasHidden = false;
        studio.resetMotion();
      }

      if (last && moving && scale > 0.68) {
        slow = Math.max(0, slow + (delta > 43 ? 1 : -0.5));
        if (slow >= 9) {
          scale *= 0.82;
          studio.resize(scale);
          slow = 0;
        }
      }

      clock += dt;
      last = now;
      const ease = 1 - Math.exp(-dt * 6);
      x = mix(x, px, ease);
      y = mix(y, py, ease);

      studio.render(take, clock, dt, x, y, velocity);
      markLive();
      wake();
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      px = (event.clientX / innerWidth) * 2 - 1;
      py = (event.clientY / innerHeight) * 2 - 1;
    }

    function syncToggle() {
      if (!button) return;
      // A paused scene can lose its WebGL context and still needs a way to resume.
      button.hidden = !allowsMotion() || (!studio && !paused);
      button.toggleAttribute("data-paused", paused);
      button.setAttribute(
        "aria-label",
        paused ? "Ativar animações" : "Pausar animações",
      );
    }

    function release() {
      live = false;
      wasHidden = false;
      lastOpacity = "";
      root?.classList.remove("pulse-live");
      root?.removeAttribute("data-motion");
      studio?.dispose();
      studio = undefined;
      syncToggle();
    }

    async function init() {
      if (!available() || studio || loading || !el) return;
      loading = true;
      try {
        const gl = el.getContext("webgl2", {
          alpha: true,
          antialias: false,
          powerPreference: "default",
        });
        if (!gl) {
          release();
          return;
        }
        const api = await import("./pulse-renderer");
        if (dead) return;
        const next = await api.createPulse(el, gl, small);
        if (dead) {
          next.dispose();
          return;
        }
        studio = next;
        lastWinWidth = innerWidth;
        lastWinHeight = innerHeight;
        lastCanvasW = el.clientWidth;
        lastCanvasH = el.clientHeight;
        studio.resize(scale);
        preference();
      } catch {
        release();
      } finally {
        loading = false;
      }
    }

    function preference() {
      const show = available();
      syncToggle();
      root!.toggleAttribute("data-motion", show);
      if (show) {
        if (studio) measure();
        else void init();
      } else {
        live = false;
        root!.classList.remove("pulse-live");
      }
    }

    function pause() {
      paused = !paused;
      preference();
    }

    function checkDialog() {
      dialog = Boolean(root?.querySelector("dialog[open]"));
      last = 0;
      wake();
    }

    function lost(event: Event) {
      event.preventDefault();
      release();
    }

    const observer = new ResizeObserver(scheduleMeasure);
    for (const section of root.querySelectorAll(
      ":scope > section,footer,[data-screen],.intro-poster",
    ))
      observer.observe(section);

    const dialogs = new MutationObserver(checkDialog);
    dialogs.observe(root, { subtree: true, attributeFilter: ["open"] });

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onOrientation);
    window.addEventListener("pointermove", move, { passive: true });
    button?.addEventListener("click", pause);
    document.addEventListener("visibilitychange", checkDialog);
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", init);
    reduced.addEventListener("change", preference);

    preference();

    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(measureFrame);
      window.clearTimeout(orientTimer);
      observer.disconnect();
      dialogs.disconnect();
      release();
      root.style.removeProperty("--w-pulse");
      root
        .querySelector<HTMLElement>(":scope > header")
        ?.style.removeProperty("--w-pulse");
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onOrientation);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", checkDialog);
      button?.removeEventListener("click", pause);
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", init);
      reduced.removeEventListener("change", preference);
    };
  }, []);

  return (
    <div className="pulse-stage" aria-hidden>
      <canvas ref={canvas} />
    </div>
  );
}
