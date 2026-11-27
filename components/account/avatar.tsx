import { initials } from "@/lib/profile";
import { cn } from "@/lib/utils";

export function Avatar({
  name,
  url,
  className,
}: {
  name: string;
  url?: string | null;
  className?: string;
}) {
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt=""
        className={cn(
          "h-10 w-10 rounded-full object-cover ring-1 ring-white/15",
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-full bg-sky-400/15 font-display text-sm font-semibold text-sky-200 ring-1 ring-sky-400/25",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
