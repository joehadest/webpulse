"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/account/avatar";
import { isSupabaseConfigured } from "@/lib/catalog-fallback";
import { createClient } from "@/lib/supabase/client";
import { displayName, firstName } from "@/lib/profile";

type AccountState = {
  name: string;
  avatarUrl: string | null;
};

export function AccountChip({ menu = false }: { menu?: boolean }) {
  const [account, setAccount] = useState<AccountState | null | undefined>(undefined);

  useEffect(() => {
    // Sem as variáveis do Supabase (ex.: deploy antes de configurar a
    // Vercel), createClient() lança erro — e um erro aqui, no menu de todas
    // as páginas, derrubava o site inteiro. Mostra só "Entrar".
    if (!isSupabaseConfigured()) {
      setAccount(null);
      return;
    }

    const supabase = createClient();
    let active = true;

    async function load() {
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

    void load();
    return () => {
      active = false;
    };
  }, []);

  if (account === undefined) {
    return (
      <span
        aria-hidden
        className={menu ? "block h-8" : "inline-block h-9 w-28 rounded-full bg-white/[0.04]"}
      />
    );
  }

  if (!account) {
    return (
      <Link
        href="/login?next=/conta"
        className={
          menu
            ? "block border-b border-white/[0.07] py-5 font-display text-2xl font-semibold text-sky-300"
            : "rounded-full px-3 py-2 text-sm text-white/70 transition hover:text-white"
        }
      >
        Minha conta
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
