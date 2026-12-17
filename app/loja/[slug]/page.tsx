import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SiteChrome } from "@/components/site-chrome";
import { PlanQuiz } from "@/components/loja/plan-quiz";
import { getProductBySlug } from "@/lib/catalog";
import {
  PRIMARY_PLAN_SLUG,
  isPrimaryPlanSlug,
  isSupabaseConfigured,
} from "@/lib/catalog-fallback";
import { createClient } from "@/lib/supabase/server";
import { MODELOS, descricaoDoProduto } from "@/lib/modelos";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ plano?: string }>;
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: "Planos WebPulse" };
  return {
    title: product.name,
    alternates: { canonical: `/loja/${product.slug}` },
    description: descricaoDoProduto(product),
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const requested = (await searchParams).plano;

  // Links antigos (/loja/gestao-pro) redirecionam para o slug canônico.
  if (isPrimaryPlanSlug(slug) && slug !== PRIMARY_PLAN_SLUG) {
    const query = requested ? `?plano=${encodeURIComponent(requested)}` : "";
    redirect(`/loja/${PRIMARY_PLAN_SLUG}${query}`);
  }

  const product = await getProductBySlug(slug);
  if (!product) notFound();

  let userEmail: string | null = null;
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;
  }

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
          {isPrimaryPlanSlug(product.slug) && (
            <nav className="test-links" aria-label="Demonstrações">
              {MODELOS.map((m) => (
                <Link key={m.slug} href={`/modelos/${m.slug}`}>
                  Testar {m.nome.toLowerCase()} ↗
                </Link>
              ))}
            </nav>
          )}
          <p className="access-notes">
            Precisa de animações 3D, landing page exclusiva ou um projeto
            especial?{" "}
            <Link href="/#contato" className="text-sky-300 underline-offset-4 hover:underline">
              Solicite um projeto sob medida (valor a combinar) ↗
            </Link>
          </p>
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
