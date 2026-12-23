import Link from "next/link";
import { Avatar } from "@/components/account/avatar";
import { WebPulseLogo } from "@/components/ui/webpulse-logo";
import { displayName, firstName } from "@/lib/profile";
import { siteConfig } from "@/lib/site-config";
import type { Profile } from "@/lib/database.types";

/** Cabeçalho simples para páginas fora da home (loja, auth, painel). */
export function SiteChrome({
  children,
  userEmail,
  profile,
}: {
  children: React.ReactNode;
  userEmail?: string | null;
  profile?: Profile | null;
}) {
  return (
    <div className="studio-shell min-h-[100svh]">
      <header className="suite-bar">
        <div className="shell flex items-center justify-between">
          <Link href="/" className="suite-brand" aria-label={siteConfig.name}>
            <WebPulseLogo decorative size={50} loading="eager" />
            <span>{siteConfig.name}</span>
          </Link>

          <nav
            aria-label="Navegação"
            className="flex items-center gap-1 sm:gap-2"
          >
            <Link
              href="/loja"
              className="rounded-full px-3 py-2 text-sm text-[var(--text-2)] transition hover:text-white"
            >
              Planos
            </Link>
            {userEmail ? (
              <>
                <Link
                  href="/conta"
                  className="inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm text-[var(--text-2)] transition hover:text-white"
                >
                  <Avatar
                    name={displayName(profile, userEmail)}
                    url={profile?.avatar_url}
                    className="h-7 w-7 text-[11px]"
                  />
                  <span className="hidden sm:inline">
                    {firstName(displayName(profile, userEmail))}
                  </span>
                </Link>
                <form action="/auth/signout" method="post">
                  <button
                    type="submit"
                    className="rounded-full px-3 py-2 text-sm text-[var(--text-3)] transition hover:text-white"
                  >
                    Sair
                  </button>
                </form>
              </>
            ) : (
              <Link
                href="/login?next=/conta"
                className="btn-ghost h-9 px-4 text-sm"
              >
                Minha conta
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
