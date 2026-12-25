export interface Project {
  kind: string;
  /** Quebrado em linhas para o título grande respirar. */
  title: string[];
  challenge: string;
  description: string;
  tags: string[];
  url: string;
  accent: string;
  featured?: boolean;
  /** Nome da direção de arte e prefixo dos arquivos em /projects/showcase. */
  scene: string;
  /**
   * "film", só na primeira: um vídeo 16:9 em .webm e .mp4, com o mesmo nome da
   * imagem. Ele ocupa a vitrine, e as outras telas ficam na galeria.
   */
  screens: { label: string; phone?: boolean; film?: boolean }[];
}

/** Projetos publicados, conferidos no GitHub e nos domínios de produção. */
export const projects: Project[] = [
  {
    kind: "Site em 3D + agendamento",
    title: ["JJ", "Tattoo"],
    challenge: "Dois artistas no mesmo estúdio. Com qual deles tatuar?",
    description:
      "A capa é uma escultura em 3D que muda conforme o artista. O visitante conhece os trabalhos, escolhe com quem tatuar e reserva dia e hora pelo site.",
    tags: ["React Three Fiber", "Blender", "Supabase"],
    url: "https://jjtattoo.webpulseservicos.com/",
    accent: "#e5392d",
    scene: "jj",
    screens: [
      { label: "Vídeo do projeto", film: true },
      { label: "Capa em 3D" },
      { label: "Agendamento no celular", phone: true },
    ],
    featured: true,
  },
  {
    kind: "Landing de eventos",
    title: ["Camarote", "PMD"],
    challenge: "Como escolher o dia da festa pelo celular?",
    description:
      "A programação reúne artistas por data. O visitante confere as atrações, vê fotos do espaço e segue para a compra do ingresso.",
    tags: ["React", "Vite", "Framer Motion"],
    url: "https://camarotepmd.webpulseservicos.com/",
    accent: "#ffb324",
    scene: "pmd",
    screens: [
      { label: "Página do evento" },
      { label: "Line-up no celular", phone: true },
    ],
  },
  {
    kind: "Site institucional",
    title: ["Baracho", "Industrial"],
    challenge: "Como mostrar a execução de um serviço industrial?",
    description:
      "A galeria organiza fotos das obras por especialidade. Quem procura isolamento, pintura ou solda pode conferir o trabalho e solicitar uma proposta.",
    tags: ["React", "Tailwind CSS", "SEO"],
    url: "https://barachosolucoes.com/",
    accent: "#ff4444",
    scene: "baracho",
    screens: [
      { label: "Página institucional" },
      { label: "Galeria de obras", phone: true },
    ],
    featured: true,
  },
  {
    kind: "Cardápio e pedidos",
    title: ["Rei dos", "Salgados"],
    challenge: "Da vitrine ao pedido por WhatsApp.",
    description:
      "A página informa se a loja está aberta e destaca a coxinha da casa. O cliente escolhe os salgados no cardápio e envia o pedido pelo WhatsApp.",
    tags: ["Next.js", "Prisma", "PostgreSQL"],
    url: "https://reidossalgados.webpulseservicos.com/",
    accent: "#efbf5d",
    scene: "rei",
    screens: [
      { label: "Vitrine de salgados" },
      { label: "Vitrine no celular", phone: true },
    ],
  },
  {
    kind: "E-commerce completo",
    title: ["Seu", "Manto"],
    challenge: "Uma peça, várias cores, tamanhos e estoques.",
    description:
      "O cliente escolhe a variação, paga pelo Mercado Pago e acompanha a compra. A equipe gerencia produtos e pedidos no painel da loja.",
    tags: ["Next.js", "Supabase", "Mercado Pago"],
    url: "https://seumanto.webpulseservicos.com/",
    accent: "#ffcf1e",
    scene: "manto",
    screens: [
      { label: "Vitrine da semana" },
      { label: "Loja no celular", phone: true },
    ],
  },
  {
    kind: "Site + painel administrativo",
    title: ["Shellton", "Auto Mecânica"],
    challenge: "O carro entrou na oficina. Em que ponto da fila está?",
    description:
      "O cliente agenda o serviço e consulta a fila pública. A equipe organiza os atendimentos no painel, com atualizações em tempo real.",
    tags: ["Next.js", "TypeScript", "Supabase Realtime"],
    url: "https://shelltonautomecanica.webpulseservicos.com/",
    accent: "#ff3446",
    scene: "shellton",
    screens: [
      { label: "Página da oficina" },
      { label: "Agendamento de serviço", phone: true },
    ],
  },
  {
    kind: "Gestão de restaurante",
    title: ["Boteco", "Kabanas Beer"],
    challenge: "Como ligar as mesas à cozinha e ao caixa?",
    description:
      "O pedido feito no celular chega ao painel de preparo e pode ser impresso. O caixa, as comandas e o estoque fazem parte do mesmo sistema.",
    tags: ["Next.js", "Supabase", "Tempo real"],
    url: "https://kabanasbeer.webpulseservicos.com/cardapio/kabanas",
    accent: "#ffc752",
    scene: "kabanas",
    screens: [
      { label: "Cardápio da mesa", phone: true },
      { label: "Detalhes da bebida", phone: true },
      { label: "Petiscos e porções", phone: true },
    ],
  },
  {
    kind: "Plataforma de campanhas",
    title: ["Jeiel", "Tattoo"],
    challenge: "Quais números ainda estão disponíveis?",
    description:
      "Uma grade permite escolher os números da campanha. O participante consulta suas reservas e o resultado, e a equipe confere os pagamentos.",
    tags: ["React", "TypeScript", "Supabase"],
    url: "https://jeieltattoo.webpulseservicos.com/",
    accent: "#f5c53b",
    scene: "jeiel",
    screens: [
      { label: "Campanha em destaque" },
      { label: "Seleção de números", phone: true },
    ],
  },
  {
    kind: "Site institucional industrial",
    title: ["DRM", "Serviços"],
    challenge: "O que a equipe já montou em campo?",
    description:
      "Fotografias e vídeos de obras apresentam as especialidades de montagem e manutenção industrial e levam ao contato comercial.",
    tags: ["React", "Vite", "TypeScript"],
    url: "https://drmm.webpulseservicos.com/",
    accent: "#60b9f3",
    scene: "drm",
    screens: [
      { label: "Página institucional" },
      { label: "Serviços em destaque", phone: true },
    ],
  },
  {
    kind: "Cardápio digital e pedidos",
    title: ["Do’Cheff", "RN"],
    challenge: "Da escolha da pizza ao acompanhamento da entrega.",
    description:
      "Cardápio digital com visual renovado em edição natalina. O cliente navega por categoria, monta o pedido pelo celular e acompanha o andamento da compra.",
    tags: ["Next.js", "TypeScript", "MongoDB"],
    url: "https://www.do-cheff-rn.com.br/",
    accent: "#e0483a",
    scene: "cheff",
    screens: [
      { label: "Página do restaurante" },
      { label: "Cardápio de pizzas", phone: true },
    ],
  },
];

/** Projetos selecionados para a vitrine do portfólio, na ordem de preferência. */
const portfolioOrder = ["jj", "baracho", "rei", "kabanas", "cheff"] as const;

export const portfolioProjects: Project[] = portfolioOrder
  .map((scene) => projects.find((project) => project.scene === scene))
  .filter((project): project is Project => Boolean(project));
