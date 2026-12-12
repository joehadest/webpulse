import { projects } from "@/lib/projects";
import { Sculpture } from "./chapter";
import { Reveal } from "./ui/reveal";

export function Stats() {
  const workshop = projects.find((project) => project.scene === "shellton")!;
  return (
    <section id="sobre" className="wp-section">
      <div className="wp-wrap wp-studio">
        <Reveal className="wp-studio-label">
          <h2 className="wp-kicker">Sobre a WebPulse</h2>
        </Reveal>
        <Reveal className="wp-manifesto">
          <p>
            Você conversa diretamente com quem <em>escreve o código.</em>
          </p>
        </Reveal>
        <Sculpture pose="studio" />
        <Reveal className="wp-studio-text">
          <p>
            A WebPulse é um estúdio brasileiro de design e desenvolvimento de
            software. Antes de desenhar uma tela, queremos entender o que
            acontece dos dois lados dela.
          </p>
          <p>
            Quando alguém agenda uma revisão, por exemplo, o motorista precisa
            saber sua vez. A oficina precisa decidir qual veículo atender em
            seguida. É assim que uma mesma tarefa orienta o site e o painel da
            equipe.
          </p>
          <a href={workshop.url} target="_blank" rel="noopener noreferrer">
            Conheça o projeto Shellton ↗
          </a>
        </Reveal>
      </div>
    </section>
  );
}
