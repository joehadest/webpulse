"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { createBoot, prepareBoot } from "./pulse-boot";
import { gate, makeTimeline, mix } from "./pulse-timeline";
import type { createPulse } from "./pulse-renderer";

type Studio = Awaited<ReturnType<typeof createPulse>>;

const TURN = Math.PI * 2;
/** Seconds after which the light pulse of a tap is over. */
const SPARK = 1.6;

let engine: Promise<typeof import("./pulse-renderer")> | undefined;
function loadEngine() {
  engine ??= import("./pulse-renderer").catch((error) => {
    engine = undefined; // a dropped connection can try again
    throw error;
  });
  return engine;
}
// The inline script already allowed motion: download while React hydrates.
if (typeof document !== "undefined" && document.querySelector("[data-motion]"))
  loadEngine().catch(() => {});

export function PulseScene() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const root = canvas.current?.closest<HTMLElement>(".landing");
    if (root) prepareBoot(root);
  }, []);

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
    // The W turned by hand: angle, speed (rad/s) and the pointer holding it.
    let spin = 0,
      spinSpeed = 0,
      spark = SPARK,
      carry = 0, // an order crossing the W: 1 to the right, -1 back
      held: number | null = null,
      heldX = 0,
      heldAt = 0,
      dragged = 0;
    let timeline: ReturnType<typeof makeTimeline> | undefined;
    let take: ReturnType<ReturnType<typeof makeTimeline>> | undefined;
    const observedSizes = new WeakMap<Element, DOMRectReadOnly>();
    const boot = createBoot(root);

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
      for (const { target, contentRect: next } of entries) {
        const known = observedSizes.get(target);
        if (
          known &&
          Math.abs(next.height - known.height) <= 1 &&
          Math.abs(next.width - known.width) <= 1
        )
          continue;
        observedSizes.set(target, next);
        if (known) changed = true;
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
      const played =
        held !== null || spin !== 0 || spinSpeed !== 0 || spark < SPARK;
      const delta = last ? now - last : 16;

      // Full refresh rate for the opening, scrolling, hands-on turns and settling
      // blur; ~33fps when idle.
      if (!moving && !played && settle <= 0 && clock > 2.4 && delta < 30) {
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
        if (boot.revealing()) boot.open();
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
      if (played) settleSpin(dt);

      // The light front follows the outline drawn by the loading screen.
      const born = boot.revealing() ? gate(clock, 0.06, 1.24) : 1;
      const view = studio.render(
        take,
        clock,
        dt,
        x,
        y,
        velocity,
        born,
        spin,
        spark,
        carry,
      );
      markLive();
      if (boot.revealing()) {
        if (currentY > 8 || born === 1) boot.drop();
        else boot.follow(view, born);
        if (clock > 2.2) boot.open();
      }
      wake();
    }

    // A pendulum: a strong flick goes all the way round, then it swings to rest
    // facing the visitor. Away from the hero and the footer it comes back quickly.
    function settleSpin(dt: number) {
      spark = Math.min(SPARK, spark + dt * (carry ? 1.35 : 1));
      if (held === null) {
        const still = !take || take.room > 0.1;
        const pull = Math.sin(spin) * 0.8 + spin * 0.22; // never stuck at half turn
        spinSpeed -=
          (pull * (still ? 7 : 40) + spinSpeed * (still ? 1.9 : 11)) * dt;
        spin += spinSpeed * dt;
        if (Math.abs(spin) < 0.002 && Math.abs(spinSpeed) < 0.01)
          spin = spinSpeed = 0;
      }
      if (Math.abs(spin) > Math.PI) spin -= Math.sign(spin) * TURN;
    }

    function grab(event: PointerEvent) {
      if (!live || !event.isPrimary || event.button !== 0) return;
      held = event.pointerId;
      heldX = event.clientX;
      heldAt = event.timeStamp;
      dragged = spinSpeed = 0;
      (event.currentTarget as Element).setPointerCapture(event.pointerId);
      wake();
    }

    function drag(event: PointerEvent) {
      if (event.pointerId !== held) return;
      const width = (event.currentTarget as Element).clientWidth;
      const step = event.clientX - heldX;
      const turn = (step / Math.max(1, width)) * 3.4;
      const seconds = Math.max(4, event.timeStamp - heldAt) / 1000;
      heldX = event.clientX;
      heldAt = event.timeStamp;
      dragged += Math.abs(step);
      spin += turn;
      spinSpeed = mix(spinSpeed, turn / seconds, 0.45);
      spinSpeed = Math.max(-15, Math.min(15, spinSpeed));
    }

    function letGo(event: PointerEvent) {
      if (event.pointerId !== held) return;
      held = null;
      if (event.timeStamp - heldAt > 90) spinSpeed = 0; // stopped before leaving
      if (event.type === "pointerup" && dragged < 6) spark = carry = 0;
    }

    // Sent by the live order when its light reaches the W.
    function relay(event: Event) {
      if (!live || !take || take.room < 0.1) return; // scrolled away meanwhile
      carry = (event as CustomEvent<1 | -1>).detail;
      spark = 0;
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
      if (!dead) boot.open();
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
        boot.reach(0.36);
        const api = await loadEngine();
        if (dead) return;
        boot.reach(0.64);
        const next = await api.createPulse(el, gl, small);
        boot.reach(0.82);
        next.resize(scale);
        await next.warm();
        await boot.finish();
        if (dead || gl.isContextLost()) {
          next.dispose();
          return;
        }
        studio = next;
        lastWinWidth = innerWidth;
        lastWinHeight = innerHeight;
        lastCanvasW = el.clientWidth;
        lastCanvasH = el.clientHeight;
        studio.resize(scale);
        boot.reveal();
        preference();
      } catch (error) {
        // Visitors get the static artwork. In development, show the reason.
        if (process.env.NODE_ENV !== "production") console.error(error);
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
        boot.open();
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
      ":scope > section,footer,[data-screen],.intro-poster,[data-order-core]",
    ))
      observer.observe(section);

    const dialogs = new MutationObserver(checkDialog);
    dialogs.observe(root, { subtree: true, attributeFilter: ["open"] });

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onOrientation);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("webpulse:pulse", relay);
    const grips = root.querySelectorAll<HTMLElement>(
      ".intro-poster, .outro-art, [data-order-core]",
    );
    const hands = [
      ["pointerdown", grab],
      ["pointermove", drag],
      ["pointerup", letGo],
      ["pointercancel", letGo],
    ] as const;
    for (const grip of grips)
      for (const [name, action] of hands) grip.addEventListener(name, action);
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
      boot.dispose();
      release();
      root.style.removeProperty("--w-pulse");
      root
        .querySelector<HTMLElement>(":scope > header")
        ?.style.removeProperty("--w-pulse");
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onOrientation);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("webpulse:pulse", relay);
      for (const grip of grips)
        for (const [name, action] of hands)
          grip.removeEventListener(name, action);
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
