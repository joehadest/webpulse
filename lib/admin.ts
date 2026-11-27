import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Quem é admin: e-mails em ADMIN_EMAILS (separados por vírgula), lidos só
 * no servidor. Sem a variável, ninguém é admin — o painel fica fechado.
 */
function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined) {
  if (!email) return false;
  return adminEmails().includes(email.trim().toLowerCase());
}

/** Para mostrar o atalho do painel admin (a página confere de novo). */
export function isAdminUser(user: { email?: string | null; email_confirmed_at?: string | null } | null) {
  return Boolean(user?.email_confirmed_at && isAdminEmail(user.email));
}

/**
 * Garante que o usuário logado é admin com e-mail confirmado. Para quem não
 * é, responde 404 — nem revela que o painel existe.
 */
export async function requireAdmin() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminUser(user)) {
    notFound();
  }
  return user;
}
