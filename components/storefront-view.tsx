import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { formatBRL, intervalLabel } from "@/lib/catalog-format";
import { isPrimaryPlanSlug } from "@/lib/catalog-fallback";
import { MODELOS, descricaoDoProduto } from "@/lib/modelos";
import type { ProductWithPlans } from "@/lib/database.types";

export function StorefrontView({ products }: { products: ProductWithPlans[] }) {
  const [featured, ...others] = products;
  if (!featured) return null;
  const monthly =
    featured.plans.find((p) => p.interval === "month") ?? featured.plans[0];
  const yearly = featured.plans.find((p) => p.interval === "year");

  return (
    <div className="landing-wrap landing-split">
      <div>
        <p className="landing-label">Planos WebPulse</p>
        <h2 className="landing-heading">
          {featured.name}
          <span>.</span>
        </h2>
        <p className="landing-body">
          {isPrimaryPlanSlug(featured.slug)
            ? "Assinatura mensal ou anual para sites mais simples e sites ou sistemas com banco de dados — incluindo modelos de cardápio digital e loja virtual com painel de gestão. Para animações 3D, landing pages exclusivas e projetos especiais, criamos sob medida."
            : descricaoDoProduto(featured)}
        </p>
        <dl className="plan-tiers">
          {monthly && (
            <div>
              <dt>
                Planos WebPulse
                <small>Site mais simples ou com banco de dados</small>
              </dt>
              <dd>
                <strong>{formatBRL(monthly.price_cents)}</strong>/
                {intervalLabel(monthly.interval)}
                {yearly &&
                  monthly !== yearly &&
                  ` ou ${formatBRL(yearly.price_cents)}/ano`}
              </dd>
            </div>
          )}
          <div>
            <dt>
              Projeto sob medida
              <small>Animações 3D, landing pages e projetos especiais</small>
            </dt>
            <dd>
              <strong>A combinar</strong>
            </dd>
          </div>
        </dl>
        <div className="plan-actions">
          <Link className="landing-button" href={"/loja/" + featured.slug}>
            Ver Planos WebPulse <ArrowRight size={18} aria-hidden />
          </Link>
          <a href="#contato" className="landing-link">
            Projeto sob medida <ArrowUpRight size={18} aria-hidden />
          </a>
          {others.map((product) => (
            <Link
              key={product.id}
              href={"/loja/" + product.slug}
              className="landing-link"
            >
              {product.name} <ArrowUpRight size={18} aria-hidden />
            </Link>
          ))}
        </div>
      </div>
      <div className="demo-phones">
        {MODELOS.map((m) => (
          <div key={m.slug}>
            <Link href={"/modelos/" + m.slug}>
              <span className="demo-device">
                <Image
                  src={m.previa}
                  alt={m.previaAlt}
                  width={390}
                  height={780}
                  unoptimized
                />
              </span>
              <span className="demo-name">
                {m.nome} <ArrowUpRight size={17} aria-hidden />
              </span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
