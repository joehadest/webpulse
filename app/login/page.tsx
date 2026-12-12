import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { safeNextPath } from "@/lib/safe-redirect";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Minha conta",
  description: "Entre na sua área WebPulse para ver perfil, assinaturas e acessos.",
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
      panelTitle="conta · entrar"
      title="Bem-vindo de volta"
      subtitle="Sua área guarda o perfil, as assinaturas e os links dos sistemas. Entre quando quiser."
      note={
        searchParams.error
          ? "Não foi possível confirmar o acesso. Tente entrar de novo."
          : buying
            ? "Para concluir o pagamento, entre ou crie sua conta. Leva menos de um minuto e não pede cartão aqui."
            : null
      }
    >
      <AuthForm mode="login" nextPath={nextPath} />
    </AuthShell>
  );
}
