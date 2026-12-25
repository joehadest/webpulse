"use client";

/**
 * Roda durante a leitura do HTML, antes da primeira pintura. No navegador o
 * React recebe "text/plain": o script já rodou e não deve rodar de novo.
 * (Padrão do guia "Preventing flash before hydration" do Next.)
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
