"use client";

import { useEffect, useRef } from "react";
import { observeInView } from "@/lib/observe";

/**
 * Linha de pulso da marca: um batimento atravessa a linha sem parar.
 * Pausa sozinha fora da tela.
 */
export function PulseLine({
  className,
  variant = "wide",
}: {
  className?: string;
  /** wide: faixa larga de seção · compact: monitor pequeno em cards */
  variant?: "wide" | "compact";
}) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return observeInView(el);
  }, []);

  const wide = variant === "wide";
  const d = wide
    ? "M0 40H470l12-10 10 10h28l10-34 14 68 12-46 8 12h24l8-6 8 6H1200"
    : "M0 30H92l6-6 6 6h10l7-24 9 48 7-32 5 8h16l5-4 5 4H240";

  return (
    <svg
      ref={ref}
      viewBox={wide ? "0 0 1200 80" : "0 0 240 60"}
      preserveAspectRatio="xMidYMid meet"
      className={`pulse-line block w-full ${className ?? ""}`}
      aria-hidden
    >
      <path d={d} className="base" />
      <path d={d} pathLength={1} className="glow" />
      <path d={d} pathLength={1} className="beat" />
    </svg>
  );
}
