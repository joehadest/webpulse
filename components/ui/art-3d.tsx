/**
 * Objeto 3D renderizado no Blender, com fundo transparente
 * (public/3d/servico-*.webp, 720×420).
 */
export function Art3d({
  name,
  alt,
}: {
  name: "site" | "store" | "dashboard" | "integration" | "design" | "maintenance";
  alt: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/3d/servico-${name}.webp`}
      alt={alt}
      width={720}
      height={420}
      loading="lazy"
      decoding="async"
      className="art3d"
    />
  );
}
