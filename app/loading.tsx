import { WebPulseLogo } from "@/components/ui/webpulse-logo";
import { SiteChrome } from "@/components/site-chrome";
export default function Loading() {
  return (
    <SiteChrome>
      <div className="shell route-state" role="status">
        <WebPulseLogo decorative size={72} loading="eager" />
        <p className="section-label">Carregando…</p>
      </div>
    </SiteChrome>
  );
}
