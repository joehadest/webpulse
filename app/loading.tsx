import { SiteChrome } from "@/components/site-chrome";
export default function Loading() {
  return (
    <SiteChrome>
      <div className="shell route-state" role="status">
        <p className="section-label">Carregando…</p>
      </div>
    </SiteChrome>
  );
}
