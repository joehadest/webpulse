import { briefingEntries, type Briefing } from "@/lib/briefing";

type Answers = {
  briefing?: Briefing;
  businessGoal?: string;
  audience?: string;
  pagesOrModules?: string;
  references?: string;
  notes?: string;
};

/**
 * Perguntas e respostas do briefing de um pedido. Pedidos antigos (antes
 * do briefing guiado) caem nos campos simples de objetivo/público/páginas.
 */
export function BriefingList({
  projectType,
  answers,
}: {
  projectType: "landing" | "system";
  answers: Answers;
}) {
  let entries = briefingEntries(projectType, answers.briefing);
  if (entries.length === 0) {
    entries = (
      [
        ["Objetivo", answers.businessGoal],
        ["Público", answers.audience],
        ["Páginas / módulos", answers.pagesOrModules],
        ["Referências", answers.references],
        ["Observações", answers.notes],
      ] as const
    )
      .filter(([, answer]) => answer?.trim())
      .map(([question, answer]) => ({ id: question, question, answer: answer as string }));
  }

  if (entries.length === 0) {
    return <p className="text-sm text-3">Sem briefing neste pedido.</p>;
  }

  return (
    <dl className="briefing-list">
      {entries.map((e) => (
        <div key={e.id} className="briefing-item">
          <dt>{e.question}</dt>
          <dd>{e.answer}</dd>
        </div>
      ))}
    </dl>
  );
}
