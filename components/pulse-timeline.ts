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
} satisfies Shot) as (keyof Shot)[];

export type CameraTake = Readonly<Shot>;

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
    offerings = area("#servicos"),
    offerExtra = area(".offer-extra");

  const services = collection("[data-service]"),
    steps = collection("[data-step]");

  const copy = find(".intro-copy"),
    art = find(".pulse-stage"),
    bottom = find(".intro-bottom");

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
    !offerings ||
    services.length < 3 ||
    steps.length < 4
  ) {
    const fallback: Shot = {
      at: 0,
      x: w * 0.5,
      y: h * 0.5,
      size: Math.min(w, h) * 0.6,
      pitch: -0.235,
      yaw: -0.56,
      roll: 0.11,
      distance: 11.7,
      fx: 0,
      fy: 0.16,
      fz: 0,
      spread: 0,
      join: 0,
      select: -2,
      room: 1,
      intensity: 1,
      wire: 0,
      cut: 0,
      pulse: 0,
    };
    return () => fallback;
  }

  const max = Math.max(1, root.getBoundingClientRect().bottom + scrollY - h);
  const width = Math.min(1520, w * 0.875);
  const left = w / 2 - width * 0.27,
    right = w / 2 + width * 0.255;
  const size = phone
    ? Math.min(w * 0.78, h * 0.4)
    : Math.min(width * 0.46, h * 0.78);
  const sy = h * (phone ? 0.295 : 0.52);
  const sx = phone ? w * 0.5 : left;
  const ax = phone ? w * 0.5 : right;
  const ay = h * (phone ? 0.28 : 0.53);

  const marks = services.map((s) => s.center - h * (phone ? 0.47 : 0.51));
  const beats = steps.map((s) => s.center - h * (phone ? 0.72 : 0.53));
  const first = Math.max(h * 0.55, marks[0]),
    last = Math.max(first + 120, marks[2]);

  // Ensure strictly monotonic scroll milestones across all desktop and mobile aspect ratios.
  const startCut = Math.max(last + 60, work.top - h * (phone ? 1.04 : 1.12));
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

  const shots: Shot[] = [];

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
      ...values,
    });
  }

  // 01 — HERO & DIAGONAL MACRO JOURNEY
  shot(0, hero.x, hero.center, hero.width, [-0.235, -0.56, 0.11, 11.7], {
    room: 1,
  });
  shot(
    first * 0.24,
    hero.x,
    hero.center - h * 0.12,
    hero.width * 1.18,
    [-0.21, -0.69, 0.16, 9.8],
    { room: 0.48, fx: 0.65, fy: 0.08 },
  );
  shot(
    first * 0.6,
    phone ? w * 0.5 : w * 0.39,
    h * 0.48,
    Math.max(w * 1.4, h * 1.62),
    [-0.29, -0.82, 0.28, 3.85],
    { fx: 2.18, fy: 0.08, fz: 0.31, spread: 0.14, pulse: 0.95 },
  );

  // 02 — SERVIÇOS (EXPLODED LAYERS + INDIVIDUAL ILLUMINATION)
  shot(first, sx, sy, size, [-0.25, -0.98, 0.22, 12.9], {
    spread: 0.88,
    select: 0,
  });
  shot(marks[1], sx, sy, size * 0.96, [0.22, -1.24, -0.18, 11.9], {
    spread: 1.16,
    select: 1,
  });
  shot(last, sx, sy, size * 0.9, [0.48, -1.06, -0.32, 10.4], {
    spread: 0.96,
    select: 2,
    wire: 0.56,
  });

  // 03 — PORTFÓLIO (SPEED RAMP CANYON PASS-THROUGH + MATCH CUT)
  shot(
    startCut,
    sx,
    phone ? sy : h * 0.48,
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

  // Quiet architectural presence behind subscription plans, FAQ and custom quote funnel.
  shot(
    plans.top - h * 0.62,
    ax,
    h * 0.4,
    size * 2.25,
    [0.08, 1.38, 0.82, 4.1],
    {
      spread: 0.34,
      wire: 0.95,
      intensity: 0.14,
    },
  );
  shot(
    faq.top - h * 0.38,
    w * 0.24,
    h * 0.66,
    size * 1.42,
    [-0.72, 1.21, 0.92, 6.5],
    { spread: 0.76, wire: 0.82, intensity: 0.13 },
  );
  shot(
    quote.top - h * 0.68,
    w * 0.16,
    h * 0.6,
    size * 1.78,
    [-0.28, 1.55, 0.43, 5.1],
    { spread: 1.25, wire: 0.95, intensity: 0.12 },
  );
  shot(
    quote.bottom - h * 0.42,
    w * 0.22,
    h * 0.65,
    size * 1.1,
    [-0.34, 1.32, -0.25, 9],
    { spread: 1.05, wire: 0.38, intensity: 0.17 },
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
    h * 0.86,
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
  const sections = [
    ...services,
    ...steps,
    work,
    about,
    tech,
    plans,
    faq,
    quote,
    end,
  ];
  const heroDiveAt = first * 0.6;

  return (scroll: number) => {
    const pos = clamp(scroll / Math.max(max, 1)) * max;
    let index = 1;
    while (index < shots.length - 1 && shots[index].at < pos) index++;
    const a = shots[index - 1],
      b = shots[index];
    const p = clamp((pos - a.at) / Math.max(1, b.at - a.at));

    // Professional speed-ramping curves:
    // 1. Cubic ramp through the portfolio canyon (startCut -> midPass -> match)
    // 2. Subtle accelerating dive into the Hero outer diagonal
    // 3. Smooth architectural dolly everywhere else.
    let t: number;
    if (a.at >= startCut - 0.5 && b.at <= match + 0.5) {
      t = a.at < midPass - 0.5 ? p * p * p : 1 - Math.pow(1 - p, 3);
    } else if (a.at > 0 && b.at <= heroDiveAt + 0.5) {
      t = p * p * (2 - p) * 0.35 + p * p * 0.65;
    } else {
      t = gate(p, 0, 1);
    }

    for (const key of keys) take[key] = mix(a[key], b[key], t);
    if (pos >= match && pos <= exit) take.y = screen.top - pos;

    // Synchronized DOM progress variables.
    const intro = gate(pos, 0, first * 0.46);
    copy?.style.setProperty("--leave", intro.toFixed(4));
    bottom?.style.setProperty(
      "--leave",
      gate(pos, 0, h * (phone ? 0.12 : 0.34)).toFixed(4),
    );
    signature.el.style.setProperty(
      "--outro",
      gate(pos, max - h * 0.4, max).toFixed(4),
    );

    // Gracefully clear .offer-extra right before the high-speed fly-through into Portfolio.
    if (offerExtra) {
      const extraLeave = gate(pos, startCut - h * 0.06, startCut + h * 0.24);
      offerExtra.el.style.setProperty("--leave", extraLeave.toFixed(4));
    }

    // Assembly rail progress synchronized with the 4-part back-to-front W lock-in.
    assembly.el.style.setProperty(
      "--assembly",
      clamp(take.join / 4).toFixed(4),
    );

    // Protect readable text columns as the 3D optics sweep across viewport halves.
    if (phone) {
      const centerStage = pos + h * 0.405;
      for (const column of [assembly, offerings]) {
        const edge = Math.max(
          -h * 0.18,
          Math.min(centerStage - column.top, column.height),
        );
        column.el.style.setProperty("--edge", edge.toFixed(1) + "px");
      }
    } else if (art) {
      const guard =
        gate(pos, first * 0.39, first * 0.58) *
        (1 - gate(pos, startCut, startCut + h * 0.24));
      art.style.setProperty("--guard", guard.toFixed(4));
    }

    for (const section of sections) {
      const travel = clamp((pos + h - section.top) / (h + section.height));
      const enter = gate(pos + h - section.top, 0, h * 0.36);
      const focus =
        1 -
        gate(
          Math.abs(section.center - pos - h * (phone ? 0.68 : 0.52)),
          0,
          h * 0.55,
        );
      const el = section.el;
      const travelStr = travel.toFixed(4);
      if (el.style.getPropertyValue("--travel") !== travelStr) {
        el.style.setProperty("--enter", enter.toFixed(4));
        el.style.setProperty("--travel", travelStr);
        el.style.setProperty("--focus", focus.toFixed(4));
      }
    }

    // Portfolio match-cut reveal & optical bezel seam handoff flash.
    const reveal = gate(pos, match - h * 0.05, exit - h * 0.07);
    const seamIn = gate(pos, match - h * 0.08, match + h * 0.02);
    const seamOut = 1 - gate(pos, match + h * 0.04, exit + h * 0.16);
    work.el.style.setProperty("--reveal", reveal.toFixed(4));
    work.el.style.setProperty("--seam", (seamIn * seamOut).toFixed(4));

    // Optical resonance for glass navigation synchronized with the 3D W energy beats.
    const wPulse = clamp(
      Math.max(take.pulse, take.cut * 0.72) * Math.min(1, take.intensity * 1.4),
    );
    const wPulseStr = wPulse.toFixed(3);
    if (root.style.getPropertyValue("--w-pulse") !== wPulseStr) {
      root.style.setProperty("--w-pulse", wPulseStr);
    }

    return take;
  };
}
