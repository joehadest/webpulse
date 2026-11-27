/**
 * Aceita só caminhos internos do próprio site ("/conta", "/loja?x=1").
 * Bloqueia redirecionamento aberto: "https://golpe.com", "//golpe.com",
 * "/\golpe.com", "@golpe.com" e variações com tab/quebra de linha (o
 * parser de URL do navegador ignora esses caracteres).
 */
export function safeNextPath(
  raw: string | null | undefined,
  fallback = "/conta",
): string {
  if (!raw || typeof raw !== "string") return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return fallback;
  }

  try {
    const base = "http://interno.local";
    const url = new URL(raw, base);
    if (url.origin !== base) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
