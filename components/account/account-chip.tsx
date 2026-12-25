"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/account/avatar";
import { UserRound } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/catalog-fallback";
import { displayName, firstName } from "@/lib/profile";

type AccountState = {
  name: string;
  avatarUrl: string | null;
};

export function useAccount() {
  const [account, setAccount] = useState<AccountState | null>(null);

  useEffect(() => {
    // Sem as variáveis do Supabase (ex.: deploy antes de configurar a
    // Vercel), createClient() lança erro — e um erro aqui, no menu de todas
    // as páginas, derrubava o site inteiro. Mostra só "Entrar".
    if (!isSupabaseConfigured()) return;
    // Sem cookie de sessão não há conta: o visitante não baixa o Supabase.
    if (!/(?:^|;\s*)sb-[^=]+-auth-token/.test(document.cookie)) return;

    let active = true;

    async function load() {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) {
        setAccount(null);
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;
      setAccount({
        name: displayName(data, user.email),
        avatarUrl: data?.avatar_url ?? null,
      });
    }

    load().catch(() => {}); // sem rede, o menu continua mostrando "Entrar"
    return () => {
      active = false;
    };
  }, []);

  return account;
}

export function AccountChip({
  account,
  menu = false,
}: {
  account: AccountState | null;
  menu?: boolean;
}) {
  if (!account) {
    return (
      <Link
        href="/login?next=/conta"
        className={
          menu
            ? "block border-b border-white/[0.07] py-5 font-display text-2xl font-semibold text-sky-300"
            : "inline-flex items-center justify-center h-10 w-10 rounded-full text-sm text-white/80 transition hover:text-white"
        }
      >
        {menu ? (
          "Minha conta"
        ) : (
          <>
            <UserRound size={19} aria-hidden />
            <span className="sr-only">Minha conta</span>
          </>
        )}
      </Link>
    );
  }

  return (
    <Link
      href="/conta"
      className={
        menu
          ? "flex items-center gap-3 border-b border-white/[0.07] py-5 font-display text-2xl font-semibold text-white"
          : "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-3 text-sm text-white/85 transition hover:border-white/20 hover:text-white"
      }
    >
      <Avatar
        name={account.name}
        url={account.avatarUrl}
        className={menu ? "h-9 w-9" : "h-7 w-7 text-[11px]"}
      />
      {menu ? account.name : firstName(account.name)}
    </Link>
  );
}
