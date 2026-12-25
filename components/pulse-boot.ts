import { frontLine, outline } from "./pulse-outline";
import type { Pose } from "./pulse-timeline";

/**
 * Loading screen of the hero. Its whole state lives in .landing[data-boot]:
 *   loading  the outline of the W is being drawn, the page waits
 *   reveal   the scene is running and a light front turns the lines into metal
 *   (none)   nothing to wait for: finished, skipped or motion not allowed
 */
export type BootHost = HTMLElement & { bootTimer?: number; bootAt?: number };

/** Longest wait. After this the page opens with the static artwork. */
const PATIENCE = 9000;

/**
 * Sent inline by the server and also called on client navigations, so it must
 * not use anything from outside its own body.
 */
export function decideBoot(root: BootHost, patience: number) {
  const link = (navigator as Navigator & { connection?: { saveData: boolean } })
    .connection;
  root.bootTimer = 0;
  root.bootAt = performance.now();
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    link?.saveData ||
    !window.WebGL2RenderingContext
  )
    return;

  // Decided before the first paint, the page never changes height afterwards.
  root.setAttribute("data-motion", "");
  const model = document.createElement("link");
  model.rel = "preload";
  model.as = "fetch";
  model.crossOrigin = "anonymous";
  model.href = "/3d/pulse.glb";
  document.head.append(model);

  const open = () => root.removeAttribute("data-boot");
  // Someone going straight to a section does not have to watch the opening.
  if (!location.hash || /^#(top|hero)$/.test(location.hash)) {
    root.setAttribute("data-boot", "loading");
    const events = ["click", "keydown", "scroll"];
    const skip = (event: Event) => {
      if (root.getAttribute("data-boot") !== "loading")
        events.forEach((name) => removeEventListener(name, skip));
      else if (
        event.type === "click"
          ? (event.target as Element).closest(".boot-skip")
          : event.type === "scroll"
            ? scrollY > 80 // the browser restored an earlier position
            : (event as KeyboardEvent).key === "Escape"
      )
        open();
    };
    events.forEach((name) => addEventListener(name, skip, { passive: true }));
  }
  // Independent of React: if the scripts never arrive, the page opens anyway.
  root.bootTimer = window.setTimeout(() => {
    open();
    root.removeAttribute("data-motion");
  }, patience);
}

export const bootScript = `(${decideBoot})(document.currentScript.parentElement,${PATIENCE})`;

/** Client navigations do not run inline scripts. Same decision, same rules. */
export function prepareBoot(root: BootHost) {
  if (root.bootTimer === undefined) decideBoot(root, PATIENCE);
}

export function createBoot(root: BootHost) {
  prepareBoot(root);
  window.clearTimeout(root.bootTimer);

  const hero = root.querySelector<HTMLElement>(".intro");
  const trace = root.querySelector<SVGElement>(".boot-trace");
  const meter = root.querySelector<HTMLElement>(".boot-meter");
  const ink = root.querySelector<SVGLinearGradientElement>("#boot-ink");
  const lines = Array.from(
    root.querySelectorAll<SVGPathElement>("[data-line]"),
  );

  let goal = 0,
    shown = 0,
    step = -1,
    since = 0,
    last = 0,
    frame = 0,
    timer = 0;
  let arrive: (() => void) | undefined;
  const loading = () => root.dataset.boot === "loading";

  function paint() {
    hero?.style.setProperty("--p", shown.toFixed(4));
    const next = Math.floor(shown * 10) * 10;
    if (next !== step) {
      step = next;
      meter?.setAttribute("aria-valuenow", String(next));
    }
  }

  function tick(now: number) {
    frame = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    if (!loading()) shown = 1;
    else if (goal >= 1)
      shown = Math.min(1, shown + dt * Math.max(0.9, (1 - shown) * 5));
    else {
      // Keeps creeping while a slow network holds the next milestone.
      const creep = 0.09 * (1 - Math.exp((since - now) / 2600));
      shown += Math.max(0, goal + creep - shown) * (1 - Math.exp(-dt * 3));
    }
    paint();
    if (shown >= 1) {
      arrive?.();
      arrive = undefined;
    } else frame = requestAnimationFrame(tick);
  }

  function open() {
    root.removeAttribute("data-boot");
    hero?.style.removeProperty("--p");
  }

  if (loading() && hero) {
    // Takes over from the CSS creep that ran before the scripts arrived.
    shown = Number.parseFloat(getComputedStyle(hero).getPropertyValue("--p"));
    if (!(shown >= 0)) shown = 0;
    hero.style.animation = "none";
    paint();
    const expire = () => {
      // Nobody is waiting in a background tab.
      if (document.hidden)
        document.addEventListener("visibilitychange", expire, { once: true });
      else if (loading()) open();
    };
    timer = window.setTimeout(
      expire,
      Math.max(2500, PATIENCE - performance.now() + (root.bootAt ?? 0)),
    );
  }

  return {
    loading,
    revealing: () => root.dataset.boot === "reveal",
    /** A real milestone: scripts, 3D engine, model, shaders. */
    reach(value: number) {
      if (!loading() || value <= goal) return;
      goal = value;
      since = performance.now();
      if (!frame) frame = requestAnimationFrame(tick);
    },
    /** Resolves when both pens have met and the outline is closed. */
    finish() {
      if (!loading()) return Promise.resolve();
      return new Promise<void>((resolve) => {
        arrive = resolve;
        this.reach(1);
      });
    },
    reveal() {
      if (loading()) root.dataset.boot = "reveal";
    },
    /** Glues the remaining lines to the moving W and erases them at the front. */
    follow(at: Pose, born: number) {
      const shape = outline(at) as Record<string, unknown>;
      for (const path of lines)
        path.setAttribute("d", shape[path.dataset.line!] as string);
      const { x, y, nx, ny } = frontLine(at, born);
      ink?.setAttribute("x1", (x - nx * 60).toFixed(1));
      ink?.setAttribute("y1", (y - ny * 60).toFixed(1));
      ink?.setAttribute("x2", (x + nx * 60).toFixed(1));
      ink?.setAttribute("y2", (y + ny * 60).toFixed(1));
    },
    /** The visitor scrolled away: the W leaves the hero, the lines cannot. */
    drop() {
      trace?.setAttribute("data-gone", "");
    },
    open,
    dispose() {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      arrive?.();
    },
  };
}
