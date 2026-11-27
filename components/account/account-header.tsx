import Link from "next/link";
import { Avatar } from "@/components/account/avatar";
import { firstName } from "@/lib/profile";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "overview", label: "Visão geral", href: "/dashboard" },
  { id: "profile", label: "Perfil e segurança", href: "/conta" },
] as const;

/** Cabeçalho comum da área do cliente: saudação + abas. */
export function AccountHeader({
  name,
  email,
  company,
  avatarUrl,
  active,
  isAdmin = false,
}: {
  name: string;
  email: string;
  company?: string | null;
  avatarUrl?: string | null;
  active: (typeof tabs)[number]["id"];
  isAdmin?: boolean;
}) {
  return (
    <header className="account-header">
      <p className="eyebrow auth-in" style={{ "--d": "0s" } as React.CSSProperties}>
        <span className="eyebrow-index">●</span>
        <span aria-hidden className="eyebrow-rule" />
        Sua área
      </p>

      <div className="auth-in mt-5 flex items-center gap-4" style={{ "--d": "0.06s" } as React.CSSProperties}>
        <Avatar name={name} url={avatarUrl} className="h-14 w-14 text-lg" />
        <div className="min-w-0">
          <h1 className="font-display text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] font-semibold leading-tight tracking-[-0.03em] text-1">
            Olá, {firstName(name)}
          </h1>
          <p className="mono mt-1 truncate text-xs text-3">
            {company ? `${company} · ` : ""}
            {email}
          </p>
        </div>
      </div>

      <nav aria-label="Área do cliente" className="account-tabs auth-in" style={{ "--d": "0.12s" } as React.CSSProperties}>
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={tab.id === active ? "page" : undefined}
            className={cn("account-tab", tab.id === active && "is-active")}
          >
            {tab.label}
          </Link>
        ))}
        {isAdmin && (
          <Link href="/admin" className="account-tab">
            Admin
          </Link>
        )}
      </nav>
    </header>
  );
}
