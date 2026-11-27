import { getActiveProducts } from "@/lib/catalog";
import { StorefrontView } from "@/components/storefront-view";

/** Seção de vendas na home — produtos SaaS ativos do catálogo. */
export async function Storefront() {
  const products = await getActiveProducts();
  return <StorefrontView products={products} />;
}
