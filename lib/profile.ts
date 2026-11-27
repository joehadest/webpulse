import type { Profile } from "@/lib/database.types";

export function displayName(
  profile: Pick<Profile, "full_name"> | null | undefined,
  email?: string | null,
) {
  const name = profile?.full_name?.trim();
  if (name) return name;
  if (email) return email.split("@")[0];
  return "Cliente";
}

export function firstName(name: string) {
  return name.split(" ")[0] || name;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "W";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
