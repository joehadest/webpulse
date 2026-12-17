import type { ProductWithPlans } from "@/lib/database.types";

export const PRIMARY_PLAN_SLUG = "planos-webpulse";
export const LEGACY_PLAN_SLUGS = ["gestao-pro"] as const;

export function isPrimaryPlanSlug(slug: string) {
  return (
    slug === PRIMARY_PLAN_SLUG ||
    (LEGACY_PLAN_SLUGS as readonly string[]).includes(slug)
  );
}

/** Catálogo local usado quando o Supabase ainda não está configurado. */
export const FALLBACK_PRODUCTS: ProductWithPlans[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    slug: PRIMARY_PLAN_SLUG,
    name: "Planos WebPulse",
    description:
      "Plano mensal ou anual para site mais simples ou com banco de dados — incluindo modelos de cardápio digital e loja virtual com painel de gestão.",
    access_notes:
      "Após a confirmação do Mercado Pago, o acesso aparece em /dashboard. Use o mesmo e-mail da conta WebPulse.",
    active: true,
    created_at: new Date().toISOString(),
    plans: [
      {
        id: "00000000-0000-4000-8000-000000000011",
        product_id: "00000000-0000-4000-8000-000000000001",
        name: "Mensal",
        price_cents: 12000,
        currency: "BRL",
        interval: "month",
        mp_preapproval_plan_id: null,
        active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: "00000000-0000-4000-8000-000000000012",
        product_id: "00000000-0000-4000-8000-000000000001",
        name: "Anual",
        price_cents: 120000,
        currency: "BRL",
        interval: "year",
        mp_preapproval_plan_id: null,
        active: true,
        created_at: new Date().toISOString(),
      },
    ],
  },
];

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}
