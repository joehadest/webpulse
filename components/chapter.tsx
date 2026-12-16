import { Reveal } from "./ui/reveal";

export function Chapter({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal>
      <div className="wp-kicker">{label}</div>
      <h2 className="wp-title">{children}</h2>
    </Reveal>
  );
}

export function Sculpture({ pose }: { pose: string }) {
  return (
    <div className="wp-art" aria-hidden>
      <div data-pose={pose} />
    </div>
  );
}
