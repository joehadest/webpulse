import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { formatBRL, intervalLabel } from "@/lib/catalog-format";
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
        <p className="landing-label">Planos por assinatura</p>
        <h2 className="landing-heading">
          {featured.name}
          <span>.</span>
        </h2>
        <p className="landing-body">
          {featured.slug === "gestao-pro"
            ? "Prefere começar com um modelo pronto? Escolha um cardápio digital ou uma loja virtual. A assinatura inclui o painel de gestão. Teste as demonstrações antes de contratar."
            : descricaoDoProduto(featured)}
        </p>
        {monthly && (
          <p className="plan-price">
            <strong>{formatBRL(monthly.price_cents)}</strong>/
            {intervalLabel(monthly.interval)}
            {yearly &&
              monthly !== yearly &&
              " ou " + formatBRL(yearly.price_cents) + "/ano"}
          </p>
        )}
        <Link className="landing-button" href={"/loja/" + featured.slug}>
          Ver planos <ArrowRight size={18} aria-hidden />
        </Link>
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
      <div className="demo-phones">
        {MODELOS.map((m) => (
          <div key={m.slug}>
            <Link href={"/modelos/" + m.slug}>
              <Image
                src={m.previa}
                alt={m.previaAlt}
                width={390}
                height={780}
                unoptimized
              />
              <span>
                {m.nome} <ArrowUpRight size={17} aria-hidden />
              </span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
