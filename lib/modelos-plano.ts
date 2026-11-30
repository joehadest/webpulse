import { formatBRL, getActiveProducts } from "@/lib/catalog";

/** Preço mensal e link de assinatura mostrados no topo dos modelos. */
export async function planoDoModelo() {
  const products = await getActiveProducts();
  const product = products.find((p) => p.slug === "gestao-pro") ?? products[0];
  const monthly = product?.plans.find((plan) => plan.interval === "month");

  return {
    href: product ? `/loja/${product.slug}` : "/loja",
    price: monthly ? formatBRL(monthly.price_cents) : null,
  };
}
