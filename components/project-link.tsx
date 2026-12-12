"use client";

import { ArrowDownRight } from "lucide-react";

export function ProjectLink({
  scene,
  children,
}: {
  scene: string;
  children: React.ReactNode;
}) {
  return (
    <a
      className="wp-case-link"
      href="#portfolio"
      onClick={(event) => {
        if (
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey
        ) {
          window.dispatchEvent(
            new CustomEvent("webpulse:project", { detail: scene }),
          );
        }
      }}
    >
      {children}
      <ArrowDownRight size={17} aria-hidden />
    </a>
  );
}
