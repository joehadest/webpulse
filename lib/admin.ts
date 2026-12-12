import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Admin precisa passar nas DUAS travas, ambas conferidas no servidor:
 *   1. e-mail listado em ADMIN_EMAILS (variável de ambiente);
 *   2. app_metadata.role = "admin" na conta do Supabase — só a chave
 *      service_role grava isso; o usuário não consegue se promover.
 * Só o e-mail não basta: com a confirmação de e-mail desligada, qualquer um
 * poderia cadastrar um endereço que ainda não tem conta. Sem a variável ou
 * sem o papel, ninguém é admin — o painel fica fechado.
 */
function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

type AuthUser = {
  email?: string | null;
  email_confirmed_at?: string | null;
  app_metadata?: Record<string, unknown>;
};

/** Para mostrar o atalho do painel admin (a página confere de novo). */
export function isAdminUser(user: AuthUser | null) {
  if (!user?.email || !user.email_confirmed_at) return false;
  return (
    user.app_metadata?.role === "admin" &&
    adminEmails().includes(user.email.trim().toLowerCase())
  );
}

/**
 * Garante que o usuário logado é admin. Para quem não é, responde 404 — nem
 * revela que o painel existe.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  // getUser() consulta o Supabase (não confia no cookie): papel removido
  // deixa de valer na hora.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminUser(user)) {
    notFound();
  }
  return user;
}
