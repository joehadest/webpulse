"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { paintField } from "./pulse-field";

// One persistent surface. Navigation keeps the same stars and the WebGL stage
// remains independent, so the background also works without a GPU.
export function Atmosphere() {
  const ref = useRef<HTMLCanvasElement>(null);
  const home = usePathname() === "/";
  useEffect(() => {
    const canvas = ref.current!;
    const resize = new ResizeObserver(() => paintField(canvas));
    resize.observe(canvas);
    return () => resize.disconnect();
  }, []);
  useEffect(() => {
    if (!home) return;
    const canvas = ref.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const sync = () => {
      raf = 0;
      const progress = Math.max(0, scrollY / Math.max(1, innerHeight));
      const intro = Math.max(0, 1 - progress);
      canvas.style.opacity = String(0.12 + 0.88 * intro * intro);
      const drift = reduced.matches ? 0 : Math.sin(progress * 0.94) * 9;
      canvas.style.transform = `translate3d(0,${drift}%,0)`;
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    reduced.addEventListener("change", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      reduced.removeEventListener("change", queue);
      canvas.removeAttribute("style");
    };
  }, [home]);
  return (
    <div aria-hidden className="wp-atmosphere">
      <canvas ref={ref} />
    </div>
  );
}
