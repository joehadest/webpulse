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
    const resize = new ResizeObserver(() => paintField(canvas));
    resize.observe(canvas);
    return () => resize.disconnect();
  }, [home]);

  if (home) return null;
  return (
    <div aria-hidden className="wp-atmosphere">
      <canvas ref={ref} />
    </div>
  );
}
