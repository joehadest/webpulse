import { Reveal } from "./ui/reveal";
import type { Pose } from "./pulse-renderer";

export function Chapter({
  index,
  label,
  children,
}: {
  index: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal>
      <div className="wp-kicker">
        <span>{index}</span>
        {label}
      </div>
      <h2 className="wp-title">{children}</h2>
    </Reveal>
  );
}

export function Sculpture({ pose, caption }: { pose: Pose; caption?: string }) {
  return (
    <div className="wp-art" aria-hidden>
      <div data-pose={pose} />
      {caption && <span>{caption}</span>}
    </div>
  );
}
