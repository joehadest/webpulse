import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { MODELOS } from "@/lib/modelos";

/** "O que você assina": cada modelo, o que ele faz e o link para testar. */
export function ModelCards() {
  return (
    <ul className="grid gap-6 lg:grid-cols-2">
      {MODELOS.map((modelo) => (
        <li key={modelo.slug} className="account-card flex flex-col gap-7 md:p-8">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <Link href={`/modelos/${modelo.slug}`} tabIndex={-1} aria-hidden className="model-phone w-36 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={modelo.previa} alt="" width={390} height={780} loading="lazy" decoding="async" />
            </Link>
            <div className="min-w-0 self-stretch sm:flex sm:flex-col sm:justify-center">
              <p className="mono text-[11px] uppercase tracking-[0.08em] text-sky-300">{modelo.para}</p>
              <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-1">{modelo.nome}</h3>
              <p className="mt-3 leading-relaxed text-2">{modelo.resumo}</p>
              <Link href={`/modelos/${modelo.slug}`} className="btn-primary group mt-5 h-11 w-full px-5 sm:w-fit">
                Testar o modelo
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <div className="grid gap-6 border-t border-[var(--line)] pt-6 sm:grid-cols-2">
            {[
              { title: "Para o seu cliente", items: modelo.cliente },
              { title: "Para você, no painel", items: modelo.painel },
            ].map((group) => (
              <div key={group.title}>
                <h4 className="text-sm font-semibold text-1">{group.title}</h4>
                <ul className="mt-3 space-y-2.5 text-sm text-2">
                  {group.items.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
