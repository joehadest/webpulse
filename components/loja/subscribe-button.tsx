"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function SubscribeButton({
  planId,
  returnTo,
  label = "Assinar",
}: {
  planId: string;
  returnTo: string;
  label?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });

      const data = (await res.json()) as {
        error?: string;
        initPoint?: string;
        loginRequired?: boolean;
      };

      if (res.status === 401 || data.loginRequired) {
        router.push(`/login?next=${encodeURIComponent(returnTo)}`);
        return;
      }

      if (!res.ok || !data.initPoint) {
        setError(data.error || "Não foi possível iniciar o checkout.");
        return;
      }

      window.location.href = data.initPoint;
    } catch {
      setError("Falha de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        aria-busy={loading}
        className="btn-primary w-full disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Redirecionando…
          </>
        ) : (
          label
        )}
      </button>
      {error && (
        <p role="alert" className="text-center text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
