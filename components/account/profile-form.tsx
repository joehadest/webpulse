"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2 } from "lucide-react";
import { FormMessage } from "@/components/auth/form-message";
import { Avatar } from "@/components/account/avatar";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/database.types";

export function ProfileForm({
  userId,
  email,
  profile,
}: {
  userId: string;
  email: string;
  profile: Profile | null;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [company, setCompany] = useState(profile?.company ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? "");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function onAvatar(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Escolha uma imagem (JPG, PNG ou WebP).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("A foto precisa ter no máximo 2 MB.");
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const supabase = createClient();
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const path = `${userId}/avatar-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type });

      if (uploadError) {
        setError("Não conseguimos enviar a foto. Tente outra imagem.");
        return;
      }

      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      setAvatarUrl(data.publicUrl);
      setInfo("Foto pronta. Salve para guardar.");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSaving(true);

    try {
      const supabase = createClient();
      const payload = {
        id: userId,
        full_name: fullName.trim() || null,
        phone: phone.trim() || null,
        company: company.trim() || null,
        avatar_url: avatarUrl || null,
        updated_at: new Date().toISOString(),
      };

      const { error: saveError } = await supabase.from("profiles").upsert(payload);
      if (saveError) {
        setError("Não conseguimos salvar agora. Tente de novo.");
        return;
      }

      // Espelha nome/foto nos metadados da conta (não bloqueia o salvar)
      const { error: metaError } = await supabase.auth.updateUser({
        data: { full_name: payload.full_name, avatar_url: payload.avatar_url },
      });
      if (metaError) console.warn("profile metadata", metaError.message);

      setInfo("Perfil atualizado.");
      router.refresh();
    } catch {
      setError("Não conseguimos salvar agora. Tente de novo.");
    } finally {
      setSaving(false);
    }
  }

  const shownName = fullName.trim() || email.split("@")[0];

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="group relative"
          aria-label="Trocar foto de perfil"
        >
          <Avatar name={shownName} url={avatarUrl} className="h-24 w-24 text-2xl" />
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition group-hover:opacity-100">
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Camera className="h-5 w-5" />
            )}
          </span>
        </button>
        <div>
          <p className="font-display text-lg font-semibold text-1">Foto de perfil</p>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-3)]">
            Opcional. JPG, PNG ou WebP até 2 MB. Se não enviar, usamos suas iniciais.
          </p>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-3 text-sm text-sky-300 hover:text-sky-200"
          >
            {avatarUrl ? "Trocar foto" : "Adicionar foto"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void onAvatar(file);
            }}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="space-y-2 sm:col-span-2">
          <span className="field-label">Nome</span>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
            placeholder="Como você quer ser chamado"
            autoComplete="name"
          />
        </label>
        <label className="space-y-2">
          <span className="field-label">Empresa</span>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className={inputClass}
            placeholder="Opcional"
            autoComplete="organization"
          />
        </label>
        <label className="space-y-2">
          <span className="field-label">Telefone</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
            placeholder="Opcional"
            autoComplete="tel"
          />
        </label>
        <label className="space-y-2 sm:col-span-2">
          <span className="field-label">E-mail</span>
          <input value={email} readOnly aria-readonly className={`${inputClass} cursor-not-allowed text-[var(--text-3)]`} />
        </label>
      </div>

      <FormMessage tone="error" message={error} />
      <FormMessage tone="success" message={info} />

      <button type="submit" disabled={saving || uploading} className="btn-primary disabled:opacity-60">
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Salvando…
          </>
        ) : (
          "Salvar perfil"
        )}
      </button>
    </form>
  );
}

const inputClass = "field auth-field";
