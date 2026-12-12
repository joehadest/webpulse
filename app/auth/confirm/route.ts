import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/safe-redirect";

const TYPES: EmailOtpType[] = ["signup", "invite", "magiclink", "recovery", "email_change", "email"];

/**
 * Confirmação por token_hash (método recomendado pelo Supabase para SSR).
 * Diferente do /auth/callback (código PKCE), funciona mesmo quando o
 * link do e-mail é aberto em OUTRO navegador ou aparelho — ex.: a pessoa
 * se cadastra no computador e confirma pelo celular.
 *
 * Para usar nos e-mails, troque nos templates do Supabase
 * (Authentication → Emails) o {{ .ConfirmationURL }} por:
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email
 * e, no de recuperação de senha:
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  if (tokenHash && type && TYPES.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      const next =
        type === "recovery" ? "/nova-senha" : safeNextPath(searchParams.get("next"), "/dashboard");
      return NextResponse.redirect(`${origin}${next}`);
    }
    console.error("auth confirm", error.message);
  }

  return NextResponse.redirect(
    `${origin}${type === "recovery" ? "/recuperar?expirado=1" : "/login?error=auth"}`,
  );
}
