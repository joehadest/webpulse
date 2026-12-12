import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { NewPasswordForm } from "@/components/auth/new-password-form";
import { isSupabaseConfigured } from "@/lib/catalog-fallback";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nova senha",
  robots: { index: false },
};

/**
 * Destino do link "esqueci a senha": o /auth/callback já trocou o código
 * por uma sessão, então aqui a pessoa só escolhe a senha nova.
 */
export default async function NovaSenhaPage() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/recuperar?expirado=1");
  }

  return (
    <AuthShell
      eyebrow="Nova senha"
      panelTitle="conta · nova senha"
      title="Crie sua senha nova"
      subtitle="Último passo. Depois disso você já entra direto na sua área."
    >
      <NewPasswordForm />
    </AuthShell>
  );
}
