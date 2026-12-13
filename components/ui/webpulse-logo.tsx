import Image from "next/image";
import { cn } from "@/lib/utils";

interface WebPulseLogoProps {
  className?: string;
  size?: number;
  loading?: "eager" | "lazy";
  decorative?: boolean;
}

export function WebPulseLogo({
  className,
  loading,
  size = 48,
  decorative = false,
}: WebPulseLogoProps) {
  return (
    <Image
      src="/logo/pulse-titanium.svg"
      alt={decorative ? "" : "WebPulse"}
      loading={loading}
      width={size}
      height={size}
      className={cn("pulse-symbol block h-auto", className)}
      unoptimized
    />
  );
}
