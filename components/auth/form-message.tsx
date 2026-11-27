import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  error: {
    icon: AlertCircle,
    className: "border-red-400/30 bg-red-400/[0.08] text-red-100",
  },
  success: {
    icon: CheckCircle2,
    className: "border-emerald-400/30 bg-emerald-400/[0.08] text-emerald-100",
  },
  info: {
    icon: Info,
    className: "border-sky-400/25 bg-sky-400/[0.07] text-sky-100",
  },
} as const;

/**
 * Mensagem de formulário com ícone. role="alert" para erros (leitores de
 * tela anunciam na hora) e "status" para o resto.
 */
export function FormMessage({
  tone,
  message,
  className,
}: {
  tone: keyof typeof tones;
  message: string | null | undefined;
  className?: string;
}) {
  if (!message) return null;
  const { icon: Icon, className: toneClass } = tones[tone];

  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "form-message flex items-start gap-2.5 rounded-[var(--radius-md)] border px-3.5 py-3 text-sm leading-relaxed",
        toneClass,
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>{message}</span>
    </p>
  );
}
