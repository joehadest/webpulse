import { formatBRL, getActiveProducts } from "@/lib/catalog";
import { isPrimaryPlanSlug } from "@/lib/catalog-fallback";

/** Preço mensal e link de assinatura mostrados no topo dos modelos. */
export async function planoDoModelo() {
  const products = await getActiveProducts();
  const product =
    products.find((p) => isPrimaryPlanSlug(p.slug)) ?? products[0];
  const monthly = product?.plans.find((plan) => plan.interval === "month");

  return {
    href: product ? `/loja/${product.slug}` : "/loja",
    price: monthly ? formatBRL(monthly.price_cents) : null,
  };
}
