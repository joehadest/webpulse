"use client";

import { useEffect, useRef } from "react";

/**
 * Remonta a cada navegação no App Router.
 * Após a animação, remove o transform residual para não quebrar sticky/fixed.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const done = () => {
      el.classList.add("page-transition-settled");
    };

    el.addEventListener("animationend", done);
    return () => el.removeEventListener("animationend", done);
  }, []);

  return (
    <div ref={ref} className="page-transition">
      {children}
    </div>
  );
}
