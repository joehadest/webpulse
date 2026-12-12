import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { formatBRL, intervalLabel } from "@/lib/catalog-format";
import { MODELOS, descricaoDoProduto } from "@/lib/modelos";
import type { ProductWithPlans } from "@/lib/database.types";
import { Chapter, Sculpture } from "./chapter";

export function StorefrontView({ products }: { products: ProductWithPlans[] }) {
  if (!products.length) return null;
  const [featured, ...others] = products;
  const monthly =
    featured.plans.find((p) => p.interval === "month") ?? featured.plans[0];
  const yearly = featured.plans.find((p) => p.interval === "year");
  return (
    <section id="sistemas" className="wp-section">
      <div className="wp-wrap">
        <div className="wp-duo">
          <div className="wp-content">
            <Chapter label="Sistemas por assinatura">{featured.name}</Chapter>

            <p className="wp-body">
              {featured.slug === "gestao-pro"
                ? "Escolha um cardápio para controlar mesas e comandas ou uma loja para gerenciar produtos, pagamentos e envios."
                : descricaoDoProduto(featured)}
            </p>
            <p className="wp-body">
              Abra uma demonstração para testar a experiência do cliente. A
              assinatura inclui o painel de gestão.
            </p>
            {monthly && (
              <p className="wp-price">
                {formatBRL(monthly.price_cents)}
                <small>
                  /{intervalLabel(monthly.interval)}{" "}
                  {yearly &&
                    monthly !== yearly &&
                    " ou " + formatBRL(yearly.price_cents) + "/ano"}
                </small>
              </p>
            )}
            <div className="wp-actions">
              <Link className="wp-cta" href={"/loja/" + featured.slug}>
                Ver planos <ArrowRight size={18} />
              </Link>
              <Link className="wp-link" href="/login?next=/conta">
                Minha conta
              </Link>
            </div>
          </div>
          <div className="wp-phones">
            <Sculpture pose="shop" />
            {MODELOS.map((m) => (
              <Link key={m.slug} href={"/modelos/" + m.slug}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.previa}
                  alt={m.previaAlt}
                  width={390}
                  height={780}
                  loading="lazy"
                />
                <span>
                  {m.nome} <ArrowUpRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        </div>
        {others.map((product) => (
          <Link
            key={product.id}
            href={"/loja/" + product.slug}
            className="wp-link"
          >
            {product.name} <ArrowUpRight size={18} />
          </Link>
        ))}
      </div>
    </section>
  );
}
