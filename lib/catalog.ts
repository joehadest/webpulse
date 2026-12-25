import {
  FALLBACK_PRODUCTS,
  LEGACY_PLAN_SLUGS,
  PRIMARY_PLAN_SLUG,
  isPrimaryPlanSlug,
  isSupabaseConfigured,
} from "@/lib/catalog-fallback";
import type {
  ProductWithPlans,
  SubscriptionWithDetails,
} from "@/lib/database.types";

export { formatBRL, intervalLabel } from "@/lib/catalog-format";

/**
 * Colunas públicas do produto. access_url fica de fora de propósito: ele
 * só é lido pelo servidor (service role) para assinaturas ativas.
 */
const PUBLIC_PRODUCT_COLUMNS =
  "id, slug, name, description, access_notes, active, created_at";

function sortPlans<T extends { active: boolean; price_cents: number }>(
  plans: T[],
) {
  return plans
    .filter((plan) => plan.active)
    .sort((a, b) => a.price_cents - b.price_cents);
}

/**
 * Normaliza o produto principal caso o banco ainda esteja com o slug/nome
 * antigo ("gestao-pro" / "Gestão Pro") antes de rodar a migração 006.
 */
function normalizeProduct<T extends { slug: string; name: string }>(
  product: T,
): T {
  if (!isPrimaryPlanSlug(product.slug)) return product;
  return {
    ...product,
    slug: PRIMARY_PLAN_SLUG,
    name: "Planos WebPulse",
  };
}

/** O catálogo é igual para todos, com ou sem login. */
export async function getActiveProducts(): Promise<ProductWithPlans[]> {
  if (!isSupabaseConfigured()) return FALLBACK_PRODUCTS;

  const { createPublicClient } = await import("@/lib/supabase/server");
  const { data: products, error } = await createPublicClient()
    .from("products")
    .select(`${PUBLIC_PRODUCT_COLUMNS}, plans(*)`)
    .eq("active", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("getActiveProducts", error.message);
    return FALLBACK_PRODUCTS;
  }

  if (!products?.length) return FALLBACK_PRODUCTS;

  return products.map((p) =>
    normalizeProduct({
      ...p,
      plans: sortPlans(p.plans ?? []),
    } as ProductWithPlans),
  );
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductWithPlans | null> {
  const lookupSlugs = isPrimaryPlanSlug(slug)
    ? [PRIMARY_PLAN_SLUG, ...LEGACY_PLAN_SLUGS]
    : [slug];

  if (!isSupabaseConfigured()) {
    return (
      FALLBACK_PRODUCTS.find((p) => lookupSlugs.includes(p.slug)) ?? null
    );
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(`${PUBLIC_PRODUCT_COLUMNS}, plans(*)`)
    .in("slug", lookupSlugs)
    .eq("active", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    if (error) console.error("getProductBySlug", error.message);
    return (
      FALLBACK_PRODUCTS.find((p) => lookupSlugs.includes(p.slug)) ?? null
    );
  }

  return normalizeProduct({
    ...data,
    plans: sortPlans(data.plans ?? []),
  } as ProductWithPlans);
}

/**
 * Links de acesso dos produtos, lidos com service role (a coluna não é
 * pública desde a migração 004). Chame só com produtos de assinaturas
 * ATIVAS do próprio usuário — quem decide isso é o painel, no servidor.
 */
export async function getAccessUrls(
  productIds: string[],
): Promise<Record<string, string>> {
  if (!productIds.length || !process.env.SUPABASE_SERVICE_ROLE_KEY) return {};

  const { createServiceClient } = await import("@/lib/supabase/server");
  const admin = createServiceClient();
  const { data, error } = await admin
    .from("products")
    .select("id, access_url")
    .in("id", productIds);

  if (error) {
    console.error("getAccessUrls", error.message);
    return {};
  }

  return Object.fromEntries(
    (data ?? [])
      .filter((row) => row.access_url)
      .map((row) => [row.id as string, row.access_url as string]),
  );
}

export async function getUserSubscriptions(
  userId: string,
): Promise<SubscriptionWithDetails[]> {
  if (!isSupabaseConfigured()) return [];

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("subscriptions")
    .select(`*, plan:plans(*, product:products(${PUBLIC_PRODUCT_COLUMNS}))`)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getUserSubscriptions", error.message);
    return [];
  }

  return ((data ?? []) as SubscriptionWithDetails[]).map((sub) =>
    sub.plan?.product
      ? {
          ...sub,
          plan: {
            ...sub.plan,
            product: normalizeProduct(sub.plan.product),
          },
        }
      : sub,
  );
}
