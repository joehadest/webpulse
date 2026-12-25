import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

// Todas as rotas menos a home ("/", por isso o .+ no fim). A home é estática e
// igual para todos: passar por aqui só atrasaria a chegada da página. A sessão
// de quem está logado é renovada pelo próprio navegador (useAccount).
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|glb|woff2|mp4|webm)$).+)",
  ],
};
