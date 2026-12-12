import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { safeNextPath } from "@/lib/safe-redirect";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Criar conta",
  description: "Crie sua área WebPulse com nome, e-mail e senha.",
};

export default async function CadastroPage({
  searchParams: query,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const searchParams = await query;
  const nextPath = safeNextPath(searchParams.next, "/conta");
  // Veio de uma compra (loja, checkout ou orçamento em andamento)?
  const buying = ["/loja", "checkout", "resumeQuote"].some((part) =>
    nextPath.includes(part),
  );

  return (
    <AuthShell
      eyebrow="Criar conta"
      panelTitle="conta · criar"
      title="Crie sua área"
      subtitle="Nome, e-mail e uma senha. Foto e o restante você completa depois, se quiser."
      note={
        buying
          ? "A conta só guarda o seu acesso. O pagamento continua no Mercado Pago, na etapa seguinte."
          : null
      }
    >
      <AuthForm mode="signup" nextPath={nextPath} />
    </AuthShell>
  );
}
