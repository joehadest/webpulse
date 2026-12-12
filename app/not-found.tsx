import { SiteChrome } from "@/components/site-chrome";
import Link from "next/link";
export default function NotFound() {
  return (
    <SiteChrome>
      <div className="shell route-state">
        <p className="section-label">Erro 404</p>
        <h1 className="studio-title">Página não encontrada.</h1>
        <p className="studio-lead">
          Confira o endereço ou volte à página inicial da WebPulse.
        </p>
        <Link className="btn-primary" href="/">
          Voltar ao início
        </Link>
      </div>
    </SiteChrome>
  );
}
