/** Helpers de formatação do catálogo — seguros para Client Components. */

export function formatBRL(cents: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function intervalLabel(interval: "month" | "year") {
  return interval === "year" ? "ano" : "mês";
}
