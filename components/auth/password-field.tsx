"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

/** Pontuação simples e honesta: comprimento + variedade de caracteres. */
export function passwordScore(value: string) {
  if (!value) return 0;
  let score = 0;
  if (value.length >= 8) score++;
  if (value.length >= 12) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  return Math.min(4, score);
}

const LABELS = ["Muito curta", "Fraca", "Razoável", "Boa", "Forte"];

export const MIN_PASSWORD = 8;

export function PasswordField({
  id,
  value,
  onChange,
  autoComplete,
  placeholder,
  showStrength = false,
  required = true,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  placeholder?: string;
  showStrength?: boolean;
  required?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const score = passwordScore(value);
  const tooShort = value.length > 0 && value.length < MIN_PASSWORD;

  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required={required}
          minLength={autoComplete === "new-password" ? MIN_PASSWORD : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
          className="field auth-field pr-12"
          placeholder={placeholder}
          aria-describedby={showStrength ? `${id}-strength` : undefined}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-3 transition-colors hover:bg-white/5 hover:text-1"
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {capsLock && (
        <p className="mono mt-2 text-[11px] text-amber-200/90">Caps Lock ligado</p>
      )}

      {showStrength && (
        <div id={`${id}-strength`} className="mt-3" aria-live="polite">
          <div className="grid grid-cols-4 gap-1.5" aria-hidden>
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={cn(
                  "h-1 rounded-full bg-white/10 transition-colors duration-300",
                  value &&
                    score >= step &&
                    (score <= 1 ? "bg-red-400" : score === 2 ? "bg-amber-300" : "bg-emerald-400"),
                )}
              />
            ))}
          </div>
          <p className="mono mt-2 text-[11px] text-3">
            {value
              ? tooShort
                ? `Use pelo menos ${MIN_PASSWORD} caracteres`
                : LABELS[score]
              : `Mínimo ${MIN_PASSWORD} caracteres · misture letras e números`}
          </p>
        </div>
      )}
    </div>
  );
}
