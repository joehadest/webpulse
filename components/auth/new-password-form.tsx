"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { MIN_PASSWORD, PasswordField } from "@/components/auth/password-field";
import { FormMessage } from "@/components/auth/form-message";

/** Etapa final da recuperação: a pessoa já entrou pelo link do e-mail. */
export function NewPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < MIN_PASSWORD) {
      setError(`A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`);
      return;
    }
    if (password !== confirm) {
      setError("As duas senhas não são iguais.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(
          updateError.message.toLowerCase().includes("different")
            ? "Escolha uma senha diferente da anterior."
            : "Não conseguimos trocar a senha. O link pode ter expirado — peça outro.",
        );
        return;
      }
      router.replace("/conta?senha=ok");
      router.refresh();
    } catch {
      setError("Falha de conexão. Tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div className="space-y-2">
        <label htmlFor="new-password" className="field-label">
          Nova senha
        </label>
        <PasswordField
          id="new-password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder="Crie uma senha nova"
          showStrength
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="confirm-password" className="field-label">
          Repita a senha
        </label>
        <PasswordField
          id="confirm-password"
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          placeholder="Digite de novo"
        />
      </div>

      <FormMessage tone="error" message={error} />

      <button type="submit" disabled={loading} className="btn-primary h-12 w-full disabled:opacity-60">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Salvando…
          </>
        ) : (
          "Salvar nova senha"
        )}
      </button>
    </form>
  );
}
