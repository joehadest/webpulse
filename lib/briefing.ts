/**
 * Briefing guiado do projeto — perguntas prontas por tipo de projeto.
 * Sem dependências de servidor: o questionário (navegador) e a API
 * (servidor) usam as MESMAS regras, então o cliente não consegue pular
 * pergunta obrigatória chamando a API direto.
 */

export type BriefingProjectType = "landing" | "system" | "custom";

export type BriefingQuestion = {
  id: string;
  question: string;
  hint?: string;
  placeholder: string;
  /** Sugestões que o cliente toca para preencher mais rápido. */
  suggestions?: string[];
  required: boolean;
  /** Campo curto (input) em vez de texto longo (textarea). */
  short?: boolean;
};

export type BriefingPage = { title: string; questions: BriefingQuestion[] };

/** Respostas do briefing: id da pergunta → texto. */
export type Briefing = Record<string, string>;

/** Mínimo de caracteres de uma resposta obrigatória. */
export const MIN_ANSWER = 12;
export const MAX_ANSWER = 2000;

const LANDING: BriefingPage[] = [
  {
    title: "Seu negócio",
    questions: [
      {
        id: "business",
        question: "Qual é o seu negócio e o que você oferece?",
        hint: "Conte como se estivesse explicando para um cliente novo.",
        placeholder: "Ex.: escritório de contabilidade em Natal, atendo MEIs e pequenas empresas com abertura de CNPJ, folha e impostos.",
        required: true,
      },
      {
        id: "audience",
        question: "Quem é o seu cliente ideal?",
        placeholder: "Ex.: donos de pequenos negócios da região, 25 a 50 anos, que querem resolver tudo pelo WhatsApp.",
        suggestions: ["Clientes da minha cidade", "Empresas (B2B)", "Público jovem", "Atendo o Brasil todo"],
        required: true,
      },
    ],
  },
  {
    title: "Objetivo do site",
    questions: [
      {
        id: "goal",
        question: "O que o site precisa fazer por você?",
        hint: "Toque nas opções que fazem sentido e complete com suas palavras.",
        placeholder: "Ex.: quero que o cliente veja meus serviços e me chame no WhatsApp para pedir orçamento.",
        suggestions: [
          "Gerar contatos no WhatsApp",
          "Passar credibilidade",
          "Mostrar portfólio / trabalhos",
          "Vender produtos",
          "Agendar horários",
          "Aparecer no Google",
        ],
        required: true,
      },
      {
        id: "sections",
        question: "Quais seções ou páginas o site deve ter?",
        placeholder: "Ex.: início, sobre mim, serviços com preços, depoimentos, perguntas frequentes e contato com mapa.",
        suggestions: ["Início", "Sobre", "Serviços", "Portfólio", "Depoimentos", "Preços", "Perguntas frequentes", "Contato", "Mapa / localização"],
        required: true,
      },
    ],
  },
  {
    title: "Identidade e visual",
    questions: [
      {
        id: "differentials",
        question: "O que diferencia você da concorrência?",
        placeholder: "Ex.: atendimento no mesmo dia, 10 anos de experiência, preço fixo sem surpresa.",
        required: true,
      },
      {
        id: "style",
        question: "Como você imagina o visual? Tem logo e cores?",
        placeholder: "Ex.: moderno e limpo, com o azul da minha logo. Tenho logo em PNG.",
        suggestions: ["Moderno e minimalista", "Sério / corporativo", "Elegante / premium", "Colorido e jovem", "Já tenho logo", "Preciso de logo"],
        required: true,
      },
      {
        id: "references",
        question: "Algum site que você gosta? (opcional)",
        placeholder: "Links ou nomes de sites, e o que gosta em cada um.",
        required: false,
      },
    ],
  },
  {
    title: "Conteúdo e domínio",
    questions: [
      {
        id: "content",
        question: "Você já tem textos e fotos para o site?",
        placeholder: "Ex.: tenho fotos do escritório; os textos preciso de ajuda.",
        suggestions: ["Tenho textos e fotos", "Tenho só fotos", "Preciso de ajuda com os textos", "Preciso de fotos de banco"],
        required: true,
      },
      {
        id: "domain",
        question: "Já tem domínio (ex.: seunegocio.com.br)?",
        placeholder: "Ex.: já tenho meunegocio.com.br no Registro.br / ainda não tenho.",
        suggestions: ["Já tenho domínio", "Preciso registrar um", "Não sei o que é"],
        required: true,
        short: true,
      },
      {
        id: "notes",
        question: "Mais alguma ideia, prazo ou detalhe? (opcional)",
        placeholder: "Tudo que ajudar a entender o projeto.",
        required: false,
      },
    ],
  },
];

const SYSTEM: BriefingPage[] = [
  {
    title: "O problema",
    questions: [
      {
        id: "business",
        question: "Qual é o seu negócio e que problema o sistema vai resolver?",
        hint: "Conte o que hoje dá trabalho, se perde ou atrasa.",
        placeholder: "Ex.: tenho uma loja de autopeças e perco vendas porque não sei o estoque real de cada peça.",
        required: true,
      },
      {
        id: "current",
        question: "Como você faz isso hoje?",
        placeholder: "Ex.: anoto no caderno e confiro numa planilha no fim do dia.",
        suggestions: ["Planilha", "Caderno / papel", "Pelo WhatsApp", "Outro sistema que não atende"],
        required: true,
      },
    ],
  },
  {
    title: "Quem usa e o que faz",
    questions: [
      {
        id: "users",
        question: "Quem vai usar o sistema?",
        placeholder: "Ex.: eu e 3 vendedores no balcão; os clientes só consultam pedidos.",
        suggestions: ["Só eu", "Minha equipe", "Meus clientes", "Entregadores", "Níveis de acesso diferentes"],
        required: true,
      },
      {
        id: "features",
        question: "Quais funções são indispensáveis?",
        hint: "Toque nas que precisa e explique as mais importantes.",
        placeholder: "Ex.: cadastro de peças com foto, baixa automática no estoque ao vender, alerta de estoque baixo.",
        suggestions: [
          "Cadastro de clientes",
          "Pedidos / vendas",
          "Estoque",
          "Agenda",
          "Financeiro / caixa",
          "Relatórios",
          "Avisos no WhatsApp",
          "Pagamento online",
          "Painel admin",
        ],
        required: true,
      },
    ],
  },
  {
    title: "Dados e detalhes",
    questions: [
      {
        id: "data",
        question: "Que informações o sistema precisa guardar?",
        placeholder: "Ex.: peças (código, nome, preço, quantidade), clientes (nome, telefone) e histórico de vendas.",
        required: true,
      },
      {
        id: "devices",
        question: "Onde vai ser usado?",
        placeholder: "Ex.: no computador do balcão e no celular dos vendedores.",
        suggestions: ["Computador", "Celular", "Tablet", "Precisa funcionar com internet ruim"],
        required: true,
        short: true,
      },
      {
        id: "references",
        question: "Algum sistema que você já usou e gostou? (opcional)",
        placeholder: "Nome do sistema ou link, e o que gosta nele.",
        required: false,
      },
      {
        id: "notes",
        question: "Mais alguma ideia, prazo ou detalhe? (opcional)",
        placeholder: "Tudo que ajudar a entender o projeto.",
        required: false,
      },
    ],
  },
];

const CUSTOM: BriefingPage[] = [
  {
    title: "Seu projeto sob medida",
    questions: [
      {
        id: "business",
        question: "Qual é o seu negócio e o que você quer construir?",
        hint: "Conte sua ideia com suas palavras — como o projeto vai destacar sua marca.",
        placeholder:
          "Ex.: estúdio de arquitetura querendo uma landing page com animações 3D e portfólio interativo para captar clientes.",
        required: true,
      },
      {
        id: "format",
        question: "O que o projeto deve incluir?",
        hint: "Toque nas opções que fazem sentido e complete com detalhes.",
        placeholder:
          "Ex.: landing page exclusiva com animações 3D no scroll, apresentação de serviços e formulário integrado ao WhatsApp.",
        suggestions: [
          "Animações 3D",
          "Landing page exclusiva",
          "Site institucional premium",
          "Efeitos interativos no scroll",
          "Banco de dados / painel",
          "Integrações sob medida",
        ],
        required: true,
      },
    ],
  },
  {
    title: "Visual e experiência",
    questions: [
      {
        id: "audience",
        question: "Quem é o seu público e qual impressão o site deve causar?",
        placeholder:
          "Ex.: clientes de alto padrão que buscam sofisticação, velocidade e confiança logo na primeira dobra.",
        suggestions: [
          "Visual cinematográfico",
          "Conversão / vendas",
          "Autoridade de marca",
          "Empresas (B2B)",
          "Público jovem",
        ],
        required: true,
      },
      {
        id: "style",
        question: "Como você imagina o visual, cores e movimento?",
        placeholder:
          "Ex.: fundo escuro minimalista com detalhes em azul metálico e transições suaves. Já tenho logo.",
        suggestions: [
          "Futurista / tecnológico",
          "Elegante / minimalista",
          "Editorial / cinematográfico",
          "Colorido e marcante",
          "Já tenho logo e identidade",
          "Preciso de direção visual",
        ],
        required: true,
      },
      {
        id: "references",
        question: "Algum site ou referência visual que você gosta? (opcional)",
        placeholder: "Links ou nomes de sites, e o que chama sua atenção neles.",
        required: false,
      },
    ],
  },
  {
    title: "Conteúdo, domínio e prazo",
    questions: [
      {
        id: "content",
        question: "Você já tem textos, fotos ou materiais visuais?",
        placeholder:
          "Ex.: tenho logo e fotos dos produtos; preciso de ajuda com os textos e modelagem 3D.",
        suggestions: [
          "Tenho textos e fotos",
          "Tenho só a ideia",
          "Preciso de ajuda com os textos",
          "Preciso de arte / 3D sob medida",
        ],
        required: true,
      },
      {
        id: "domain",
        question: "Já tem domínio e alguma data desejada para lançar?",
        placeholder:
          "Ex.: já tenho seunegocio.com.br, quero lançar no próximo mês.",
        suggestions: [
          "Já tenho domínio",
          "Preciso registrar um",
          "Sem pressa",
          "Tenho data de lançamento",
        ],
        required: true,
        short: true,
      },
      {
        id: "notes",
        question: "Mais alguma ideia, integração ou detalhe? (opcional)",
        placeholder: "Tudo que ajudar a estimar valor e prazo com precisão.",
        required: false,
      },
    ],
  },
];

export const BRIEFING: Record<BriefingProjectType, BriefingPage[]> = {
  landing: LANDING,
  system: SYSTEM,
  custom: CUSTOM,
};

export function briefingQuestions(type: BriefingProjectType) {
  return BRIEFING[type].flatMap((page) => page.questions);
}

export function answerOk(q: BriefingQuestion, value: string | undefined) {
  const v = (value ?? "").trim();
  if (!q.required) return true;
  return v.length >= (q.short ? 3 : MIN_ANSWER);
}

export function pageComplete(page: BriefingPage, briefing: Briefing) {
  return page.questions.every((q) => answerOk(q, briefing[q.id]));
}

/**
 * Limpa as respostas (só ids conhecidos, texto aparado e limitado) e diz
 * qual pergunta obrigatória ficou faltando. Usado pela API antes de cobrar.
 */
export function sanitizeBriefing(
  type: BriefingProjectType,
  raw: unknown,
): { briefing: Briefing; missing: BriefingQuestion | null } {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const briefing: Briefing = {};
  let missing: BriefingQuestion | null = null;

  for (const q of briefingQuestions(type)) {
    const value = typeof input[q.id] === "string" ? (input[q.id] as string).trim().slice(0, MAX_ANSWER) : "";
    if (value) briefing[q.id] = value;
    if (!missing && !answerOk(q, value)) missing = q;
  }
  return { briefing, missing };
}

/** Acrescenta uma sugestão ao texto (ou tira, se já estiver lá). */
export function toggleSuggestion(current: string, suggestion: string) {
  if (hasSuggestion(current, suggestion)) {
    // Remove só o item tocado (e a vírgula dele), sem mexer no resto do texto.
    const escaped = suggestion.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const item = new RegExp(`(^|[,;\\n])\\s*${escaped}\\s*(?=[,;\\n]|$)`, "i");
    return current
      .replace(item, "$1")
      .replace(/^[\s,;]+/, "")
      .replace(/([,;])\s*([,;])/g, "$1")
      .replace(/[\s,;]+$/, "");
  }
  return current.trim() ? `${current.trim().replace(/[,;]$/, "")}, ${suggestion}` : suggestion;
}

export function hasSuggestion(current: string, suggestion: string) {
  return current
    .split(/\s*[,;]\s*|\n/)
    .some((p) => p.trim().toLowerCase() === suggestion.toLowerCase());
}

/** Lista pergunta/resposta para exibir (painel admin, WhatsApp). */
export function briefingEntries(type: BriefingProjectType, briefing: Briefing | undefined | null) {
  if (!briefing) return [];
  return briefingQuestions(type)
    .filter((q) => briefing[q.id]?.trim())
    .map((q) => ({ id: q.id, question: q.question.replace(/\s*\(opcional\)$/, ""), answer: briefing[q.id] }));
}
