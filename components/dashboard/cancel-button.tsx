"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

/**
 * Cancelamento em duas etapas, confirmado no próprio card (sem o
 * window.confirm cinza do navegador).
 */
export function CancelButton({ subscriptionId }: { subscriptionId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onCancel() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Não foi possível cancelar agora.");
        return;
      }
      setConfirming(false);
      router.refresh();
    } catch {
      setError("Falha de conexão. Tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="link-u text-sm text-3 hover:text-red-200"
      >
        Cancelar assinatura
      </button>
    );
  }

  return (
    <div className="cancel-confirm" role="group" aria-label="Confirmar cancelamento">
      <p className="text-sm text-2">
        Cancelar a renovação? O Mercado Pago para de cobrar e o acesso é
        encerrado.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="btn h-9 border border-red-400/40 bg-red-400/10 px-4 text-sm text-red-100 hover:bg-red-400/20 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Cancelando…
            </>
          ) : (
            "Sim, cancelar"
          )}
        </button>
        <button type="button" onClick={() => setConfirming(false)} disabled={loading} className="btn-ghost h-9 px-4 text-sm">
          Manter assinatura
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-300">{error}</p>}
    </div>
  );
}
