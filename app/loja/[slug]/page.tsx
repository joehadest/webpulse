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

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: "Produto" };
  return {
    title: product.name,
    alternates: { canonical: `/loja/${product.slug}` },
    description: descricaoDoProduto(product),
  };
}

export default async function ProductPage({ params }: Props) {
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

  return (
    <SiteChrome userEmail={userEmail}>
      <div className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.1),transparent_50%)]"
        />
        <div className="relative mx-auto max-w-[var(--shell)] px-[var(--gutter)] py-16 md:py-24">
          <Link
            href="/loja"
            className="text-sm text-[var(--text-3)] transition hover:text-sky-300"
          >
            ← Voltar à loja
          </Link>

          <div className="mt-8 grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div>
              <p className="eyebrow mb-3">
                <span aria-hidden className="eyebrow-rule" />
                Antes de assinar
              </p>
              <h1 className="font-display text-4xl font-semibold tracking-tight text-[var(--text-1)] md:text-5xl">
                {product.name}
              </h1>
              <p className="mt-4 max-w-xl text-lg text-[var(--text-2)]">
                {descricaoDoProduto(product)}
              </p>
              <p className="mt-6 max-w-xl text-sm text-[var(--text-3)]">
                Responda algumas perguntas — no final a gente indica o plano que
                faz mais sentido pro seu caso. Só então você assina.
              </p>
              {product.slug === "gestao-pro" && (
                <ul className="mt-6 grid max-w-xl gap-3 sm:grid-cols-2">
                  {MODELOS.map((modelo) => (
                    <li key={modelo.slug}>
                      <Link href={`/modelos/${modelo.slug}`} className="area-card block h-full transition hover:border-sky-400/40">
                        <span className="block font-medium text-[var(--text-1)]">{modelo.nome}</span>
                        <span className="mt-1 block text-sm text-[var(--text-3)]">{modelo.para}</span>
                        <span className="mt-3 block text-sm text-sky-300">Testar o modelo →</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {product.access_notes && (
                <p className="mt-6 max-w-xl rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] p-4 text-sm text-[var(--text-2)]">
                  {product.access_notes}
                </p>
              )}
            </div>

            <PlanQuiz productName={product.name} plans={product.plans} />
          </div>
        </div>
      </div>
    </SiteChrome>
  );
}
