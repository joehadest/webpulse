import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = {
  title: "Recuperar senha",
  description: "Receba um link para criar uma nova senha da sua área WebPulse.",
  robots: { index: false },
};

export default async function RecoverPage({
  searchParams: query,
}: {
  searchParams: Promise<{ expirado?: string }>;
}) {
  const searchParams = await query;
  return (
    <AuthShell
      eyebrow="Recuperar senha"
      title="Recupere o acesso"
      subtitle="Informe o e-mail da conta. Se houver um cadastro, enviaremos um link para criar uma nova senha."
      note={
        searchParams.expirado
          ? "Esse link de recuperação expirou ou já foi usado. Peça um novo abaixo."
          : null
      }
    >
      <AuthForm mode="recover" />
    </AuthShell>
  );
}
