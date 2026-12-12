import { Chapter, Sculpture } from "./chapter";
import { Reveal } from "./ui/reveal";

const stack = [
  ["Design e protótipos", "Figma", "Blender"],
  ["Interfaces e interação", "React", "Next.js", "Three.js"],
  ["Lógica e dados", "TypeScript", "Supabase", "PostgreSQL"],
  ["Integrações e publicação", "Mercado Pago", "Vercel"],
];

export function TechStack() {
  return (
    <section id="tecnologia" className="wp-section">
      <div className="wp-wrap wp-duo">
        <div className="wp-content">
          <Chapter index="04" label="Tecnologias">
            Por dentro <br />
            <em>do projeto.</em>
          </Chapter>
          <ul className="wp-stack">
            {stack.map(([area, ...tools], i) => (
              <Reveal key={area} as="li" delay={0.06 * i}>
                <span className="wp-tags">{area}</span>
                <div>
                  {tools.map((tool) => (
                    <span key={tool}>{tool}</span>
                  ))}
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
        <Sculpture pose="tech" caption="W–04   /   Camadas" />
      </div>
    </section>
  );
}
