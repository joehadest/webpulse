import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteChrome } from "@/components/site-chrome";
import { PlanQuiz } from "@/components/loja/plan-quiz";
import { getProductBySlug } from "@/lib/catalog";
import { isSupabaseConfigured } from "@/lib/catalog-fallback";
import { createClient } from "@/lib/supabase/server";
import { MODELOS, descricaoDoProduto } from "@/lib/modelos";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ plano?: string }>;
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: "Produto" };
  return {
    title: product.name,
    alternates: { canonical: `/loja/${product.slug}` },
    description: descricaoDoProduto(product),
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  let userEmail: string | null = null;
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;
  }

  const requested = (await searchParams).plano;
  const resumed = userEmail
    ? product.plans.find((p) => p.id === requested)?.id
    : undefined;
  return (
    <SiteChrome userEmail={userEmail}>
      <div className="shell checkout-layout">
        <section className="checkout-product">
          <Link href="/loja#planos" className="back-link">
            ← Planos
          </Link>
          <h1 className="studio-title">{product.name}</h1>
          <p className="studio-lead">{descricaoDoProduto(product)}</p>
          {product.slug === "gestao-pro" && (
            <nav className="test-links" aria-label="Demonstrações">
              {MODELOS.map((m) => (
                <Link key={m.slug} href={`/modelos/${m.slug}`}>
                  Testar {m.nome.toLowerCase()} ↗
                </Link>
              ))}
            </nav>
          )}
          {product.access_notes && (
            <p className="access-notes">
              {product.access_notes.replace("em /dashboard", "no seu painel")}
            </p>
          )}
        </section>
        <PlanQuiz
          key={resumed}
          initialPlan={resumed}
          productName={product.name}
          plans={product.plans}
          loggedIn={!!userEmail}
        />
      </div>
    </SiteChrome>
  );
}
