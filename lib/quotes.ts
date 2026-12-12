import type { ProjectQuote } from "@/lib/database.types";
import { isSupabaseConfigured } from "@/lib/catalog-fallback";

export async function getUserQuotes(userId: string): Promise<ProjectQuote[]> {
  if (!isSupabaseConfigured()) return [];

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("project_quotes")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getUserQuotes", error.message);
    return [];
  }

  return (data ?? []) as ProjectQuote[];
}
