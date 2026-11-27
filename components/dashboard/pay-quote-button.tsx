"use client";

import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

/** Retoma o pagamento de um orçamento em aberto (preço sempre do servidor). */
export function PayQuoteButton({ quoteId }: { quoteId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quoteId }),
      });
      const data = (await res.json()) as { error?: string; initPoint?: string };
      if (!res.ok || !data.initPoint) {
        setError(data.error || "Não foi possível abrir o pagamento.");
        setLoading(false);
        return;
      }
      window.location.href = data.initPoint;
    } catch {
      setError("Falha de conexão. Tente de novo.");
      setLoading(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={onClick} disabled={loading} className="btn-primary group h-10 px-5 text-sm disabled:opacity-60">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Abrindo Mercado Pago…
          </>
        ) : (
          <>
            Concluir pagamento
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </>
        )}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-300">{error}</p>}
    </div>
  );
}
