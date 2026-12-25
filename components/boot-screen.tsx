import { InlineScript } from "./ui/inline-script";
import { bootScript } from "./pulse-boot";
import { openingOutline, OUTLINE } from "./pulse-outline";

/** Primeiro filho do <main>: decide, antes da primeira pintura, se há espera. */
export function BootScript() {
  return <InlineScript html={bootScript} />;
}

const rim = ["rim-a", "rim-b"] as const;
const face = ["face-a", "face-b"] as const;

/** O W em linhas de luz, desenhado onde o metal vai aparecer. */
export function BootTrace() {
  const { tip, ...lines } = openingOutline();
  return (
    <svg
      className="boot-trace"
      viewBox={`0 0 ${OUTLINE} ${OUTLINE}`}
      fill="none"
      aria-hidden
    >
      <defs>
        {/* Antes da revelação o gradiente fica fora do quadro: tudo aceso. */}
        <linearGradient
          id="boot-ink"
          gradientUnits="userSpaceOnUse"
          x1="-900"
          y1="0"
          x2="-800"
          y2="0"
        >
          <stop offset="0.42" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" />
          <stop offset="0.66" stopColor="#c9f1ff" />
          <stop offset="1" stopColor="#8fdcff" />
        </linearGradient>
        {Object.entries(lines).map(([name, d]) => (
          <path key={name} id={`boot-${name}`} data-line={name} pathLength="1" d={d} />
        ))}
      </defs>
      <g stroke="url(#boot-ink)" strokeLinejoin="round">
        <g className="boot-ghost">
          <use href="#boot-rear" />
          <use href="#boot-ribs" />
          <use href="#boot-rim-a" />
          <use href="#boot-rim-b" />
        </g>
        <use className="boot-rear" href="#boot-rear" />
        <use className="boot-ribs" href="#boot-ribs" />
        <g className="boot-face">
          {face.map((id) => (
            <use key={id} href={`#boot-${id}`} />
          ))}
        </g>
        {["boot-halo", "boot-rim", "boot-probe", "boot-pen"].map((layer) => (
          <g key={layer} className={layer}>
            {rim.map((id) => (
              <use key={id} href={`#boot-${id}`} />
            ))}
          </g>
        ))}
      </g>
      <circle className="boot-flash" cx={tip[0]} cy={tip[1]} r="46" />
    </svg>
  );
}

export function BootStatus() {
  return (
    <div className="boot">
      <div
        className="boot-meter"
        role="progressbar"
        aria-label="Carregando a animação 3D"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        suppressHydrationWarning
      >
        <span aria-hidden>Carregando</span>
        <span className="boot-count" aria-hidden />
      </div>
      <button type="button" className="boot-skip">
        Pular
      </button>
    </div>
  );
}
