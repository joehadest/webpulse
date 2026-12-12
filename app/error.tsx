"use client";
import { SiteChrome } from "@/components/site-chrome";
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <SiteChrome>
      <div className="shell route-state" role="alert">
        <p className="section-label">WebPulse</p>
        <h1 className="studio-title">Não foi possível carregar esta página.</h1>
        <button className="btn-primary" onClick={retry}>
          Tentar novamente
        </button>
      </div>
    </SiteChrome>
  );
}
