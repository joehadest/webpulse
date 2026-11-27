"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2, MailCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { MIN_PASSWORD, PasswordField } from "@/components/auth/password-field";
import { FormMessage } from "@/components/auth/form-message";

type Mode = "login" | "signup" | "recover";

function friendlyAuthError(message: string) {
  const text = message.toLowerCase();
  if (text.includes("invalid login") || text.includes("invalid credentials")) {
    return "E-mail ou senha não conferem. Confira e tente de novo.";
  }
  if (text.includes("email not confirmed")) {
    return "Falta confirmar o e-mail. Abra o link que enviamos e depois entre.";
  }
  if (text.includes("already registered") || text.includes("already been registered")) {
    return "Esse e-mail já tem uma conta. Entre por aqui.";
  }
  if (text.includes("rate limit") || text.includes("too many")) {
    return "Muitas tentativas seguidas. Aguarde um minuto e tente de novo.";
  }
  if (text.includes("password")) {
    return `Use uma senha com pelo menos ${MIN_PASSWORD} caracteres.`;
  }
  if (text.includes("email")) {
    return "Confira se o e-mail está escrito certo.";
  }
  return "Não conseguimos concluir agora. Tente de novo em instantes.";
}

export function AuthForm({
  mode,
  nextPath = "/conta",
}: {
  mode: Mode;
  nextPath?: string;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";
  const isSignup = mode === "signup";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (isSignup && password.length < MIN_PASSWORD) {
      setError(`Use uma senha com pelo menos ${MIN_PASSWORD} caracteres.`);
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const cleanEmail = email.trim().toLowerCase();

      if (mode === "recover") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${origin}/auth/callback?next=/nova-senha`,
        });
        // Mesma resposta exista ou não a conta (não revela quem é cliente).
        if (resetError && !resetError.message.toLowerCase().includes("not found")) {
          setError(friendlyAuthError(resetError.message));
          return;
        }
        setSentTo(cleanEmail);
        return;
      }

      if (isLogin) {
        const { error: signError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (signError) {
          setError(friendlyAuthError(signError.message));
          return;
        }
        router.push(nextPath);
        router.refresh();
        return;
      }

      const { data, error: signError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });

      if (signError) {
        setError(friendlyAuthError(signError.message));
        return;
      }

      // Sem confirmação de e-mail ativa, a sessão já vem pronta.
      if (data.session) {
        router.push(nextPath);
        router.refresh();
        return;
      }

      setSentTo(cleanEmail);
    } catch {
      setError("Falha de conexão. Tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  const nextQuery = `?next=${encodeURIComponent(nextPath)}`;

  // Confirmação: e-mail de cadastro ou de recuperação enviado
  if (sentTo) {
    return (
      <div className="auth-sent text-center">
        <span className="icon-tile mx-auto h-12 w-12 text-sky-300">
          <MailCheck className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <p className="mt-5 font-display text-xl font-semibold tracking-tight text-1">
          Confira seu e-mail
        </p>
        <p className="mx-auto mt-2 max-w-[34ch] text-sm leading-relaxed text-2">
          {mode === "recover"
            ? "Se existir uma conta com esse e-mail, o link para criar uma senha nova chega em instantes em "
            : "Enviamos o link de confirmação para "}
          <span className="text-1">{sentTo}</span>.
        </p>
        <p className="mono mt-4 text-[11px] text-3">Não chegou? Olhe a caixa de spam.</p>
        <button
          type="button"
          onClick={() => setSentTo(null)}
          className="link-u mt-6 text-sm text-sky-300"
        >
          Usar outro e-mail
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate={false}>
      {isSignup && (
        <div className="space-y-2">
          <label htmlFor="name" className="field-label">
            Como podemos te chamar
          </label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="field auth-field"
            placeholder="Seu nome"
          />
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="email" className="field-label">
          E-mail
        </label>
        <input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field auth-field"
          placeholder="voce@email.com"
        />
      </div>

      {mode !== "recover" && (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="password" className="field-label mb-0">
              Senha
            </label>
            {isLogin && (
              <Link href="/recuperar" className="link-u text-xs text-2 hover:text-sky-200">
                Esqueci a senha
              </Link>
            )}
          </div>
          <PasswordField
            id="password"
            value={password}
            onChange={setPassword}
            autoComplete={isLogin ? "current-password" : "new-password"}
            placeholder={isSignup ? "Crie uma senha" : "Sua senha"}
            showStrength={isSignup}
          />
        </div>
      )}

      <FormMessage tone="error" message={error} />

      <button type="submit" disabled={loading} className="btn-primary group h-12 w-full disabled:opacity-60">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Um instante…
          </>
        ) : (
          <>
            {isLogin ? "Entrar" : isSignup ? "Criar minha conta" : "Enviar link"}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </>
        )}
      </button>

      {isSignup && (
        <p className="text-center text-xs leading-relaxed text-3">
          Ao criar a conta você concorda em receber e-mails sobre seus pedidos.
          Nada de spam.
        </p>
      )}

      <div className="auth-switch text-center text-sm text-3">
        {isLogin ? (
          <p>
            Ainda não tem conta?{" "}
            <Link href={`/cadastro${nextQuery}`} className="link-u text-sky-300">
              Criar agora
            </Link>
          </p>
        ) : (
          <p>
            {mode === "recover" ? "Lembrou a senha?" : "Já tem conta?"}{" "}
            <Link href={`/login${nextQuery}`} className="link-u text-sky-300">
              Entrar
            </Link>
          </p>
        )}
      </div>
    </form>
  );
}
