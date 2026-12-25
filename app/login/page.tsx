import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { safeNextPath } from "@/lib/safe-redirect";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Minha conta",
  description: "Entre na sua área WebPulse para ver perfil, assinaturas e acessos.",
  alternates: { canonical: "/login" },
};

export default async function LoginPage({
  searchParams: query,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const searchParams = await query;
  const nextPath = safeNextPath(searchParams.next, "/conta");
  // Veio de uma compra (loja, checkout ou orçamento em andamento)?
  const buying = ["/loja", "checkout", "resumeQuote"].some((part) =>
    nextPath.includes(part),
  );

  return (
    <AuthShell
      eyebrow="Entrar"
      title="Minha conta"
      subtitle="Acompanhe seus projetos, gerencie assinaturas e abra os sistemas da sua empresa."
      note={
        searchParams.error
          ? "Não foi possível confirmar o acesso. Tente entrar de novo."
          : buying
            ? "Entre ou crie uma conta para continuar com o pagamento pelo Mercado Pago."
            : null
      }
    >
      <AuthForm mode="login" nextPath={nextPath} />
    </AuthShell>
  );
}
