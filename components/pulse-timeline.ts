// The scroll position is the playhead. All measurements are in document pixels.
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function gate(x: number, from: number, to: number) {
  if (Math.abs(to - from) < 0.0001) return x >= to ? 1 : 0;
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
}

type Shot = {
  at: number;
  x: number;
  y: number;
  size: number;
  pitch: number;
  yaw: number;
  roll: number;
  distance: number;
  fx: number;
  fy: number;
  fz: number;
  spread: number;
  join: number;
  select: number;
  room: number;
  intensity: number;
  wire: number;
  cut: number;
  pulse: number;
  draft: number;
};

const keys = Object.keys({
  at: 0,
  x: 0,
  y: 0,
  size: 0,
  pitch: 0,
  yaw: 0,
  roll: 0,
  distance: 0,
  fx: 0,
  fy: 0,
  fz: 0,
  spread: 0,
  join: 0,
  select: 0,
  room: 0,
  intensity: 0,
  wire: 0,
  cut: 0,
  pulse: 0,
  draft: 0,
} satisfies Shot) as (keyof Shot)[];

export type CameraTake = Readonly<Shot>;

/** Camera of the first frame. The loading outline is projected through it too. */
export const opening = {
  pitch: -0.2,
  yaw: -0.48,
  roll: 0.075,
  distance: 12.4,
  fx: 0.11,
  fy: 0.16,
  fz: 0,
  room: 0.72,
};

/** Opening push-in, idle sway and pointer response applied to a camera take. */
export function pose(
  t: typeof opening,
  clock: number,
  live = 1,
  px = 0,
  py = 0,
  bank = 0,
) {
  const open = gate(clock, 0, 2.25) * live;
  const zoom = 1 + 0.068 * (1 - open) * t.room;
  const sway = 0.044 * Math.sin(clock * 0.52);
  return {
    open,
    zoom,
    dolly: t.distance * zoom,
    pitch: t.pitch + (py * 0.052 + sway * 0.42 + bank * 0.036) * live,
    yaw: t.yaw + (px * 0.1 + sway - 0.15 * (1 - open) * t.room) * live,
    roll: t.roll + bank * 0.016 * live,
    lift: (Math.sin(clock * 0.8) * 0.0085 * live) / zoom,
    fx: t.fx,
    fy: t.fy,
    fz: t.fz,
  };
}
export type Pose = ReturnType<typeof pose>;

export function makeTimeline(root: HTMLElement, canvas: HTMLCanvasElement) {
  const w = Math.max(1, canvas.clientWidth),
    h = Math.max(1, canvas.clientHeight),
    phone = w <= 800;

  const find = (selector: string) => root.querySelector<HTMLElement>(selector);
  const measure = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return {
      el,
      top: r.top + scrollY,
      bottom: r.bottom + scrollY,
      center: r.top + scrollY + r.height / 2,
      x: r.left + r.width / 2,
      height: r.height,
      width: r.width,
    };
  };
  const area = (name: string) => {
    const el = find(name);
    if (!el) return null;
    return measure(el);
  };
  const collection = (name: string) =>
    Array.from(root.querySelectorAll<HTMLElement>(name), measure);

  const hero = area(".intro-poster"),
    end = area(".outro-art"),
    work = area("#portfolio"),
    screen = area("[data-screen]"),
    about = area(".assembly-intro"),
    tech = area(".tech-feature"),
    plans = area("#sistemas"),
    faq = area("#faq"),
    quote = area("#contato"),
    signature = area(".landing-signature"),
    assembly = area("#sobre"),
    order = area("[data-order]"),
    scene = area("[data-order-scene]"),
    slot = area("[data-order-core]");

  const steps = collection("[data-step]");

  const art = find(".pulse-stage");
  const header = find(":scope > header");
  const varCache = new WeakMap<HTMLElement, Record<string, string>>();
  const setVar = (el: HTMLElement | null, prop: string, value: string) => {
    if (!el) return;
    let cache = varCache.get(el);
    if (!cache) {
      cache = {};
      varCache.set(el, cache);
    }
    if (cache[prop] !== value) {
      cache[prop] = value;
      el.style.setProperty(prop, value);
    }
  };

  // Match the poster while the other sections finish rendering. The small
  // horizontal offset compensates for the taller right stroke in perspective.
  const start: Shot = {
    ...opening,
    at: 0,
    x: hero?.x ?? w / 2,
    y: hero?.center ?? h / 2,
    size: hero?.width ?? Math.min(w, h) * 0.6,
    spread: 0,
    join: 0,
    select: -2,
    intensity: 1,
    wire: 0,
    cut: 0,
    pulse: 0,
    draft: 0,
  };

  if (
    !hero ||
    !end ||
    !work ||
    !screen ||
    !about ||
    !tech ||
    !plans ||
    !faq ||
    !quote ||
    !signature ||
    !assembly ||
    !order ||
    !scene ||
    !slot ||
    steps.length < 4
  ) {
    return () => start;
  }

  const max = Math.max(1, root.getBoundingClientRect().bottom + scrollY - h);
  const width = Math.min(1520, w * 0.875);
  const size = phone
    ? Math.min(w * 0.78, h * 0.4)
    : Math.min(width * 0.46, h * 0.78);
  const ax = phone ? w * 0.5 : w / 2 + width * 0.255;
  const ay = h * (phone ? 0.28 : 0.53);

  // The live order (components/live-order.tsx) stays on screen from "pin" to
  // "free". In windows too short for it, both are the same and it scrolls by.
  const pin = order.top,
    free = Math.max(pin, order.bottom - scene.height),
    pinned = free > pin + 1,
    stacked = getComputedStyle(scene.el).getPropertyValue("--stacked") === "1",
    inside = slot.center - scene.top + (stacked ? slot.height * 0.05 : 0);
  const slotY = (pos: number) =>
    inside + Math.max(0, pin - pos) + Math.min(0, free - pos);
  // Stacked, the question comes first, alone with the open W.
  const dock = pinned
      ? pin + h * (stacked ? 0.66 : 0.06)
      : Math.max(h * 0.3, pin + inside - h * 0.62),
    part = pinned ? free - h * 0.36 : dock + h * 0.3;
  const lag = stacked ? 0.24 : 0;
  const dockSize = Math.min(
    slot.width * 0.62,
    slot.height * (stacked ? 1.22 : 1.6),
  );

  const beats = steps.map((s) => s.center - h * (phone ? 0.72 : 0.53));

  // Ensure strictly monotonic scroll milestones across all desktop and mobile aspect ratios.
  const startCut = Math.max(part + 60, work.top - h * (phone ? 1.04 : 1.12));
  const match = Math.max(
    startCut + 140,
    screen.top - h * (phone ? 0.54 : 0.645),
  );
  const midPass = mix(startCut, match, 0.46);
  const exit = Math.max(match + 50, screen.top - h * (phone ? 0.34 : 0.39));
  const portfolioOut = Math.max(
    exit + 10,
    work.bottom - h * (phone ? 0.75 : 0.56),
  );
  const complete = Math.max(
    portfolioOut + 20,
    about.center - h * (phone ? 0.72 : 0.53),
  );
  const techEntry = Math.max(beats[3] + 40, tech.top - h * 0.42);
  const techCruise = Math.max(techEntry + 40, tech.center - h * 0.44);

  const shots: Shot[] = [start];

  // "size" is the projected span of the 6.624 unit wide source at the focus plane.
  function shot(
    at: number,
    x: number,
    y: number,
    span: number,
    view: [number, number, number, number],
    values: Partial<Shot> = {},
  ) {
    const [pitch, yaw, roll, distance] = view;
    shots.push({
      at,
      x,
      y,
      size: span,
      pitch,
      yaw,
      roll,
      distance,
      fx: 0,
      fy: 0.16,
      fz: 0,
      spread: 0,
      join: 0,
      select: -2,
      room: 0,
      intensity: 1,
      wire: 0,
      cut: 0,
      pulse: 0,
      draft: 0,
      ...values,
    });
  }

  // 01–02 — PEDIDO AO VIVO: the W opens on the way, closes in the slot between
  // the phone and the kitchen, and carries the orders from one to the other.
  if (pinned && stacked) {
    const y = Math.max(h * 0.34, 84 + size * 0.52),
      open = size * 0.92;
    shot(pin, w * 0.5, y, open, [-0.25, -0.98, 0.22, 12.9], { spread: 0.88 });
    shot(
      pin + h * 0.26,
      w * 0.5,
      y,
      open * 0.97,
      [0.12, -1.16, -0.06, 12.4],
      { spread: 1.06, wire: 0.3 },
    );
  } else {
    shot(dock * 0.5, w * 0.5, h * 0.5, size, [-0.25, -0.98, 0.22, 12.9], {
      spread: 0.92,
    });
  }
  shot(dock, slot.x, slotY(dock), dockSize, [-0.2, -0.5, 0.075, 12.4], {
    room: 0.6,
  });
  shot(part, slot.x, slotY(part), dockSize, [-0.16, -0.32, 0.05, 12.4], {
    room: 0.6,
  });

  // 03 — PORTFÓLIO (SPEED RAMP CANYON PASS-THROUGH + MATCH CUT)
  shot(
    startCut,
    w * 0.5,
    h * (phone ? 0.36 : 0.48),
    size * 0.98,
    [0.29, -0.79, -0.46, 7.8],
    {
      spread: 1.16,
      select: 2,
      wire: 0.68,
      fx: 0.52,
    },
  );
  // Verified in Blender Cycles (take-096): unobstructed dive through the luminous canyon
  // between titanium faceplate and Ion Core, aligning LightA diagonally into the match cut.
  shot(
    midPass,
    w * 0.5,
    h * 0.52,
    Math.max(w, h) * 2.02,
    [0.04, -0.64, -0.68, 3.05],
    {
      spread: 1.15,
      fx: 1.95,
      fy: 0.12,
      fz: 0.68,
      wire: 0.22,
      cut: 0.14,
      pulse: 0.72,
    },
  );
  shot(
    match,
    screen.x,
    screen.top - match,
    screen.width * (phone ? 1.52 : 1.58),
    [0, 0, 0, 3.3],
    { cut: 1, fx: 2.528, fy: 0.256, fz: 0.255, pulse: 0.4 },
  );
  shot(
    exit,
    screen.x,
    screen.top - exit,
    screen.width * (phone ? 1.48 : 1.54),
    [0, 0, 0, 4.1],
    {
      cut: 1,
      fx: 2.528,
      fy: 0.256,
      fz: 0.255,
      intensity: 0,
    },
  );

  // 04 — SOBRE E PROCESSO (BACK-TO-FRONT PRECISION ASSEMBLY)
  shot(portfolioOut, ax, ay, size, [0.45, 1.09, -0.48, 13], {
    spread: 1.18,
    intensity: 0,
  });
  shot(complete, ax, ay, size * 0.92, [-0.25, 0.96, -0.18, 13], {
    spread: 1,
  });
  const turns: [number, number, number][] = [
    [0.08, 1.19, -0.08],
    [0.34, 0.92, 0.15],
    [0.12, 0.49, 0.04],
    [-0.21, -0.36, 0.09],
  ];
  beats.forEach((at, i) => {
    const [pitch, yaw, roll] = turns[i];
    shot(at, ax, ay, size * (0.94 + 0.025 * i), [pitch, yaw, roll, 12], {
      spread: 1,
      join: i + 1,
      pulse: i === 3 ? 1 : 0,
    });
  });

  // 05 — TECNOLOGIA E SISTEMAS (TWO-BEAT INTERIOR CONDUCTIVE GLIDE)
  shot(
    techEntry,
    phone ? w * 0.52 : w * 0.8,
    ay,
    phone ? size * 1.54 : size * 1.92,
    [0.48, 1.08, 0.42, 4.8],
    { spread: 0.48, fx: 0.36, fy: 0.38, fz: 0.22, wire: 0.92 },
  );
  shot(
    techCruise,
    phone ? w * 0.54 : w * 0.84,
    ay,
    phone ? size * 1.68 : size * 2.12,
    [0.58, 1.24, 0.54, 4.15],
    { spread: 0.42, fx: 0.18, fy: 0.52, fz: 0.25, wire: 1, pulse: 0.48 },
  );

  // PLANOS, DÚVIDAS E ORÇAMENTO — the metal returns to the drawing board: light
  // lines leave the text readable while the next project is being planned.
  const paper = phone ? 0.5 : 0.85;
  shot(
    plans.top - h * 0.3,
    phone ? w * 0.5 : w * 0.75,
    h * 0.5,
    size * 1.3,
    [0.3, 0.74, -0.12, 9.5],
    { spread: 0.85, draft: 1, intensity: paper },
  );
  shot(
    faq.top - h * 0.3,
    phone ? w * 0.5 : w * 0.23,
    h * 0.74,
    size * 0.98,
    [0.26, -0.62, 0.08, 11],
    { spread: 0.9, draft: 1, intensity: paper },
  );
  shot(
    faq.bottom - h * 0.7,
    phone ? w * 0.5 : w * 0.25,
    h * 0.7,
    size * 1.02,
    [-0.24, -0.36, 0.08, 11],
    { spread: 0.6, draft: 1, intensity: paper },
  );
  shot(
    quote.top - h * 0.16,
    phone ? w * 0.5 : w * 0.73,
    h * 0.55,
    size * 1.55,
    [-0.24, 0.5, 0.06, 9.5],
    { spread: 0.7, draft: 1, intensity: paper },
  );
  shot(
    quote.bottom - h * 0.7,
    phone ? w * 0.5 : w * 0.6,
    h * 0.66,
    size * 1.3,
    [0.14, 0.82, -0.1, 11],
    { spread: 0.9, draft: 1, intensity: paper },
  );

  // 06 — CONTATO E RODAPÉ (MONOLITHIC RECONSTRUCTION + HERO-ECHOING SIGNATURE PULSE)
  const safeTop = Math.max(84, end.top - max);
  const available = Math.max(110, signature.top - max - safeTop);
  const finish = Math.min(w * (phone ? 0.78 : 0.4), available * 1.24);
  const finishY = safeTop + available * 0.52;
  const outroApproach = Math.min(max - 2, end.top - h * 0.82);
  const outroLock = Math.min(max - 1, end.top - h * 0.34);

  shot(
    outroApproach,
    w * 0.5,
    h * (phone ? 0.86 : 0.95),
    finish * 0.86,
    [0.06, 0.92, -0.14, 12.6],
    { spread: 0.9, intensity: 0.84 },
  );
  shot(
    outroLock,
    end.x,
    mix(h * 0.74, finishY, 0.5),
    finish * 0.94,
    [-0.12, 0.16, -0.02, 12.1],
    { spread: 0.1, intensity: 1, room: 0.42, pulse: 0.65 },
  );
  shot(max, end.x, finishY, finish, [-0.19, -0.38, 0.075, 11.4], {
    spread: 0,
    room: 0.84,
    pulse: 1,
  });

  shots.sort((a, b) => a.at - b.at);
  const take = { ...shots[0] };
  // On phones the text scrolls up to the W. Each line fades before touching it.
  const lines = (name: string, low: number, high: number) =>
    phone ? collection(name).map((line) => ({ ...line, low, high })) : [];
  const clearTargets = [
    ...lines(".assembly-intro > *", 0.36, 0.49),
    ...lines("[data-step] > span, [data-step] > div > *", 0.36, 0.49),
  ];
  const sections = [
    ...steps,
    work,
    about,
    tech,
    plans,
    faq,
    quote,
    end,
  ].map((section) => ({ ...section, lastTravel: "" }));

  return (scroll: number) => {
    const pos = clamp(scroll / Math.max(max, 1)) * max;
    let index = 1;
    while (index < shots.length - 1 && shots[index].at < pos) index++;
    const a = shots[index - 1],
      b = shots[index];
    const p = clamp((pos - a.at) / Math.max(1, b.at - a.at));

    // Reserve the rapid camera move for the transition into the portfolio.
    let t: number;
    if (a.at >= startCut - 0.5 && b.at <= match + 0.5) {
      t = a.at < midPass - 0.5 ? p * p * p : 1 - Math.pow(1 - p, 3);
    } else {
      t = gate(p, 0, 1);
    }

    for (const key of keys) take[key] = mix(a[key], b[key], t);
    if (pos >= match && pos <= exit) take.y = screen.top - pos;
    if (pos >= dock && pos <= part) take.y = slotY(pos);

    // Synchronized DOM progress variables.
    setVar(signature.el, "--outro", gate(pos, max - h * 0.4, max).toFixed(4));

    // The question, the devices and the wires of the live order.
    const away = pinned ? gate(pos, part, free) : 0;
    // Beside the W they arrive together. Stacked, they close in once it is there.
    const enter = pinned
      ? gate(pos, dock - h * (stacked ? 0.15 : 0.58), dock + h * lag)
      : 1;
    const ask = !pinned
      ? 1
      : stacked
        ? gate(pos, pin - h * 0.36, pin - h * 0.06) *
          (1 - gate(pos, pin + h * 0.28, pin + h * 0.42))
        : gate(pos, dock - h * 0.13, dock + h * 0.03);
    const near = pinned
      ? gate(pos, dock + h * (lag - 0.08), dock + h * (lag + 0.06))
      : 1;
    setVar(scene.el, "--in", enter.toFixed(4));
    setVar(scene.el, "--out", away.toFixed(4));
    setVar(scene.el, "--ask", (ask * (1 - away)).toFixed(4));
    setVar(
      scene.el,
      "--near",
      (near * (1 - gate(away, 0, 0.3))).toFixed(4),
    );
    scene.el.toggleAttribute("data-away", enter < 0.7 || away > 0.3);
    scene.el.toggleAttribute(
      "data-docked",
      pos >= dock - 1 && near > 0.6 && pos <= part + 1,
    );

    // Assembly rail progress synchronized with the 4-part back-to-front W lock-in.
    setVar(assembly.el, "--assembly", clamp(take.join / 4).toFixed(4));

    // Protect readable text columns as the 3D optics sweep across viewport halves.
    // On mobile, use per-line GPU opacity (--clear) instead of animating mask-image
    // across multi-thousand-pixel sections (which stalls WebKit tile rasterization).
    if (phone) {
      for (const item of clearTargets) {
        const clear = gate(item.top - pos, h * item.low, h * item.high);
        setVar(item.el, "--clear", clear.toFixed(3));
      }
    } else if (art) {
      const aside =
        gate(pos, mix(beats[3], techEntry, 0.35), techEntry) *
        (1 - gate(pos, plans.top - h * 0.7, plans.top - h * 0.3));
      setVar(art, "--aside", aside.toFixed(4));
    }

    for (const section of sections) {
      const travel = clamp((pos + h - section.top) / (h + section.height));
      const travelStr = travel.toFixed(4);
      if (section.lastTravel !== travelStr) {
        section.lastTravel = travelStr;
        const enter = gate(pos + h - section.top, 0, h * 0.36);
        const focus =
          1 -
          gate(
            Math.abs(section.center - pos - h * (phone ? 0.68 : 0.52)),
            0,
            h * 0.55,
          );
        const el = section.el;
        el.style.setProperty("--enter", enter.toFixed(4));
        el.style.setProperty("--travel", travelStr);
        el.style.setProperty("--focus", focus.toFixed(4));
      }
    }

    // Portfolio match-cut reveal & optical bezel seam handoff flash.
    const reveal = gate(pos, match - h * 0.05, exit - h * 0.07);
    const seamIn = gate(pos, match - h * 0.08, match + h * 0.02);
    const seamOut = 1 - gate(pos, match + h * 0.04, exit + h * 0.16);
    setVar(work.el, "--reveal", reveal.toFixed(4));
    setVar(work.el, "--seam", (seamIn * seamOut).toFixed(4));

    // Optical resonance for glass navigation synchronized with the 3D W energy beats.
    // Scoped directly to <header> so style invalidation never cascades across .landing.
    const wPulse = clamp(
      Math.max(take.pulse, take.cut * 0.72) * Math.min(1, take.intensity * 1.4),
    );
    setVar(header, "--w-pulse", wPulse.toFixed(3));

    return take;
  };
}
