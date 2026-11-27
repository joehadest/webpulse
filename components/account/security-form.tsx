"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { FormMessage } from "@/components/auth/form-message";
import { MIN_PASSWORD, PasswordField } from "@/components/auth/password-field";

/** Troca de senha, separada do perfil e com erro real quando falha. */
export function SecurityForm() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (password.length < MIN_PASSWORD) {
      setError(`A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`);
      return;
    }
    if (password !== confirm) {
      setError("As duas senhas não são iguais.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        const text = updateError.message.toLowerCase();
        setError(
          text.includes("different")
            ? "Escolha uma senha diferente da atual."
            : text.includes("reauth")
              ? "Por segurança, saia e entre de novo antes de trocar a senha."
              : "Não conseguimos trocar a senha agora. Tente de novo.",
        );
        return;
      }
      setPassword("");
      setConfirm("");
      setSuccess("Senha atualizada. Use a nova no próximo acesso.");
    } catch {
      setError("Falha de conexão. Tente de novo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="sec-password" className="field-label">
            Nova senha
          </label>
          <PasswordField
            id="sec-password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            placeholder="Crie uma senha nova"
            showStrength
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="sec-confirm" className="field-label">
            Repita a senha
          </label>
          <PasswordField
            id="sec-confirm"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            placeholder="Digite de novo"
          />
        </div>
      </div>

      <FormMessage tone="error" message={error} />
      <FormMessage tone="success" message={success} />

      <button type="submit" disabled={saving || !password} className="btn-ghost h-11 px-5 text-sm disabled:opacity-50">
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Salvando…
          </>
        ) : (
          "Trocar senha"
        )}
      </button>
    </form>
  );
}
