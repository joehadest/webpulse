"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { Pose, createPulse } from "./pulse-renderer";

type Studio = Awaited<ReturnType<typeof createPulse>>;

export function PulseScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const toggle = useRef<() => void>(() => {});
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = canvas.current!,
      stage = el.parentElement!;
    const root = stage.closest<HTMLElement>(".wp")!;
    const menu = root.querySelector<HTMLDialogElement>("#wp-navigation");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & {
      connection?: { saveData: boolean };
      deviceMemory?: number;
    };
    const small =
      innerWidth < 760 ||
      (nav.deviceMemory ?? 8) <= 4 ||
      navigator.hardwareConcurrency <= 4;
    let initializing = false;
    let frozen = false;
    let studio: Studio | undefined,
      dead = false,
      frame = 0,
      last = 0,
      clock = 0,
      start = 0,
      drag = 0,
      spin = 0;
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      dragging = false,
      dirty = true;
    const handle = root.querySelector<HTMLElement>('[data-pose="hero"]')!;
    const slots = () =>
      Array.from(root.querySelectorAll<HTMLElement>("[data-pose]"));
    let keys: { pose: Pose; center: number; left: number; width: number }[] =
      [];
    let canvasSize = 1;
    function measure() {
      canvasSize = el.clientWidth || 1;
      keys = slots()
        .filter((s) => s.offsetWidth > 0)
        .map((s) => {
          const b = s.getBoundingClientRect();
          return {
            pose: s.dataset.pose as Pose,
            center: b.top + scrollY + b.height / 2,
            left: b.left + b.width / 2,
            width: b.width,
          };
        });
      dirty = true;
    }
    function resize() {
      measure();
      studio?.resize();
    }
    const observer = new ResizeObserver(measure);
    // The streamed catalog can replace its placeholder even with an unchanged height.
    const changes = new MutationObserver(measure);
    changes.observe(root, { childList: true });
    slots().forEach((s) => observer.observe(s));
    observer.observe(root);
    window.addEventListener("resize", resize);
    resize();
    const mix = (a: number, b: number, f: number) => a + (b - a) * f;
    function draw(now: number) {
      if (
        !studio ||
        !keys.length ||
        frozen ||
        dead ||
        document.hidden ||
        reduced.matches
      )
        return;
      frame = requestAnimationFrame(draw);
      if (now - last < (small ? 32 : 21) && !dirty) return;
      const elapsed = Math.min(0.06, (now - last) / 1000);
      last = now;
      clock += elapsed;
      const focus = scrollY + innerHeight * 0.5;
      let i = 0;
      while (i + 1 < keys.length && keys[i + 1].center < focus) i++;
      const a = keys[i],
        b = keys[i + 1] ?? a;
      const progress = Math.min(
        1,
        Math.max(0, (focus - a.center) / Math.max(1, b.center - a.center)),
      );
      const t = progress * progress * (3 - 2 * progress);
      // Follow the nearest content slot. Dim while passing behind text.
      const position =
        progress < 0.27 ? 0 : progress > 0.73 ? 1 : (progress - 0.27) / 0.46;
      const continuous =
        a.pose === "hero" || (a.pose === "studio" && b.pose === "process");
      // On narrow screens the two slots often have whole paragraphs between
      // them. Follow the section until its model is out of view.
      const stacked = innerWidth <= 850;
      const movement = stacked
        ? Number(progress >= 0.5)
        : continuous
          ? t
          : position * position * (3 - 2 * position);
      const center = mix(a.center, b.center, movement) - scrollY;
      const side = mix(a.width, b.width, movement);
      const crossing = Math.sin(Math.PI * t);
      const visibility = stacked
        ? Math.min(1, Math.abs(progress - 0.5) * 6)
        : continuous
          ? 1
          : 1 - crossing * crossing;
      // Let the product screens occupy the foreground of the store.
      const opacity =
        visibility *
        mix(a.pose === "shop" ? 0.16 : 1, b.pose === "shop" ? 0.16 : 1, t);
      const left = mix(a.left, b.left, movement);
      stage.style.transform = `translate3d(${left}px,${center}px,0) scale(${side / canvasSize})`;
      stage.style.opacity = String(opacity);
      if (
        center + side * 0.5 < 0 ||
        center - side * 0.5 > innerHeight ||
        opacity < 0.08
      ) {
        dirty = false;
        return;
      }
      dirty = false;
      const smooth = 1 - Math.exp(-elapsed * 8);
      x = mix(x, tx, smooth);
      y = mix(y, ty, smooth);
      if (!dragging) drag = mix(drag, 0, smooth * 0.48);
      spin = mix(spin, drag, smooth * 1.55);
      studio.render(a.pose, b.pose, t, clock, x, y, spin);
    }
    function sync() {
      cancelAnimationFrame(frame);
      const show = Boolean(studio && !reduced.matches && !dead);
      setActive(show);
      root.classList.toggle("pulse-running", show && !frozen);
      // Keep the last frame under the menu without changing the user's pause setting.
      if (show && !frozen && !document.hidden && !menu?.open) {
        dirty = true;
        frame = requestAnimationFrame(draw);
      }
    }
    function move(e: PointerEvent) {
      if (dragging) drag = (e.clientX - start) * 0.012;
      if (e.pointerType === "mouse") {
        tx = (e.clientX / innerWidth) * 2 - 1;
        ty = (e.clientY / innerHeight) * 2 - 1;
      }
    }
    function down(e: PointerEvent) {
      if (!studio || reduced.matches) return;
      start = e.clientX;
      dragging = true;
      handle.setPointerCapture(e.pointerId);
    }
    function up() {
      dragging = false;
    }
    function stop() {
      dead = true;
      cancelAnimationFrame(frame);
      studio?.dispose();
      root.classList.remove("pulse-running");
      setActive(false);
    }
    async function init() {
      if (
        nav.connection?.saveData ||
        reduced.matches ||
        dead ||
        studio ||
        initializing
      )
        return;
      initializing = true;
      const gl = el.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      if (!gl) {
        initializing = false;
        return;
      }
      try {
        const api = await import("./pulse-renderer");
        if (dead) return;
        const result = await api.createPulse(el, gl, small);
        if (dead) {
          result.dispose();
          return;
        }
        studio = result;
        studio.resize();
        measure();
        sync();
      } catch {
        stop();
      } finally {
        initializing = false;
      }
    }
    toggle.current = () => {
      frozen = !frozen;
      setPaused(frozen);
      sync();
    };
    function preference() {
      sync();
      void init();
    }
    function scroll() {
      dirty = true;
    }
    const menuObserver = new MutationObserver(sync);
    if (menu) menuObserver.observe(menu, { attributeFilter: ["open"] });
    const idle = window.setTimeout(init, 100);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pointermove", move);
    handle.addEventListener("pointerdown", down);
    handle.addEventListener("lostpointercapture", up);
    el.addEventListener("webglcontextlost", stop);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", preference);
    return () => {
      clearTimeout(idle);
      stop();
      observer.disconnect();
      changes.disconnect();
      menuObserver.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerdown", down);
      handle.removeEventListener("lostpointercapture", up);
      el.removeEventListener("webglcontextlost", stop);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", preference);
    };
  }, []);
  return (
    <>
      <div className="wp-stage" aria-hidden>
        <canvas ref={canvas} />
      </div>
      {active && (
        <button
          className="wp-play"
          type="button"
          onClick={() => toggle.current()}
          aria-label={paused ? "Ativar animações 3D" : "Pausar animações 3D"}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      )}
    </>
  );
}
