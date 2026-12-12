import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { KeyRound, UserRound } from "lucide-react";
import { AccountHeader } from "@/components/account/account-header";
import { ProfileForm } from "@/components/account/profile-form";
import { SecurityForm } from "@/components/account/security-form";
import { FormMessage } from "@/components/auth/form-message";
import { SiteChrome } from "@/components/site-chrome";
import { isAdminUser } from "@/lib/admin";
import { isSupabaseConfigured } from "@/lib/catalog-fallback";
import { displayName } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/database.types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Perfil e segurança",
  description: "Edite nome, foto, dados e senha da sua área WebPulse.",
  robots: { index: false },
};

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

function CardHeader({ icon: Icon, title, body }: { icon: typeof UserRound; title: string; body: string }) {
  return (
    <div className="mb-7 flex items-start gap-3.5">
      <span className="icon-tile h-10 w-10 shrink-0 text-sky-300">
        <Icon className="h-4 w-4" strokeWidth={1.75} />
      </span>
      <div>
        <h2 className="font-display text-lg font-semibold tracking-tight text-1">{title}</h2>
        <p className="mt-0.5 text-sm text-2">{body}</p>
      </div>
    </div>
  );
}

export default async function ContaPage({
  searchParams: query,
}: {
  searchParams: Promise<{ senha?: string }>;
}) {
  const searchParams = await query;
  if (!isSupabaseConfigured()) {
    return (
      <SiteChrome>
        <div className="mx-auto max-w-lg px-[var(--gutter)] py-24 text-center">
          <h1 className="font-display text-3xl font-semibold">Meu perfil</h1>
          <p className="mt-4 text-[var(--text-2)]">Configure o Supabase para ativar a área do cliente.</p>
        </div>
      </SiteChrome>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) redirect("/login?next=/conta");

  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const profile = data as Profile | null;
  const name = displayName(profile, user.email);

  return (
    <SiteChrome userEmail={user.email} profile={profile}>
      <div className="account-stage">
        <div aria-hidden className="auth-glow" />
        <div className="shell relative py-12 md:py-16">
          <AccountHeader
            isAdmin={isAdminUser(user)}
            name={name}
            email={user.email}
            company={profile?.company}
            avatarUrl={profile?.avatar_url}
            active="profile"
          />

          {searchParams.senha === "ok" && (
            <FormMessage tone="success" message="Senha nova salva. Você já está dentro da sua área." className="mt-8 max-w-3xl" />
          )}

          <div className="mt-10 grid max-w-3xl gap-6">
            <section className="account-card auth-in md:p-8" style={d(0.15)}>
              <CardHeader icon={UserRound} title="Perfil" body="Nome, foto e contato. Tudo opcional." />
              <ProfileForm userId={user.id} email={user.email} profile={profile} />
            </section>

            <section className="account-card auth-in md:p-8" style={d(0.22)}>
              <CardHeader icon={KeyRound} title="Segurança" body="Troque a senha de acesso à sua área." />
              <SecurityForm />
            </section>
          </div>
        </div>
      </div>
    </SiteChrome>
  );
}
