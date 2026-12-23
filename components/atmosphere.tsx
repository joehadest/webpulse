"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { paintField } from "./pulse-field";

export function Atmosphere() {
  const ref = useRef<HTMLCanvasElement>(null);
  const home = usePathname() === "/";

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const coarse = window.matchMedia("(pointer: coarse)");
    let lastW = 0;
    let lastH = 0;
    let orientTimer = 0;

    function sync(force = false) {
      if (!canvas) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      const widthChanged = Math.abs(w - lastW) > 1;
      const heightChanged = Math.abs(h - lastH) > 1;
      if (!force && !widthChanged) {
        if (!heightChanged) return;
        if (coarse.matches && Math.abs(h - lastH) < 220) return;
      }
      lastW = w;
      lastH = h;
      paintField(canvas);
    }

    function onOrientation() {
      window.clearTimeout(orientTimer);
      orientTimer = window.setTimeout(() => sync(true), 180);
    }

    const resize = new ResizeObserver(() => sync(false));
    resize.observe(canvas);
    window.addEventListener("orientationchange", onOrientation);
    sync(true);
    return () => {
      window.clearTimeout(orientTimer);
      resize.disconnect();
      window.removeEventListener("orientationchange", onOrientation);
    };
  }, [home]);

  if (home) return null;
  return (
    <div aria-hidden className="wp-atmosphere">
      <canvas ref={ref} />
    </div>
  );
}
