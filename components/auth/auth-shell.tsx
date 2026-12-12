import type { ReactNode } from "react";
import { SiteChrome } from "@/components/site-chrome";
import { FormMessage } from "./form-message";

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  note,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  note?: string | null;
  children: ReactNode;
}) {
  return (
    <SiteChrome>
      <div className="access-layout shell">
        <section className="access-form">
          <p className="section-label">{eyebrow}</p>
          <h1 className="studio-title">{title}</h1>
          <p className="studio-lead">{subtitle}</p>
          {note && <FormMessage tone="info" message={note} className="mt-5" />}
          <div className="mt-7">{children}</div>
        </section>
        <div className="access-art" aria-hidden />
      </div>
    </SiteChrome>
  );
}
