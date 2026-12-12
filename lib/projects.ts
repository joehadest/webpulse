export interface Project {
  kind: string;
  /** Quebrado em linhas para o título grande respirar. */
  title: string[];
  description: string;
  tags: string[];
  url: string;
  accent: string;
  featured?: boolean;
  /** Nome da direção de arte e prefixo dos arquivos em /projects/showcase. */
  scene: string;
  screens: { label: string; phone?: boolean }[];
}

/** Projetos publicados, conferidos no GitHub e nos domínios de produção. */
export const projects: Project[] = [
  {
    kind: "Landing de eventos",
    title: ["Camarote", "PMD"],
    description:
      "Venda de ingressos com line-up, galeria e animações de rolagem. Feita para converter no celular, onde acontece a maior parte do acesso.",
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
    description:
      "Isolamento térmico e acústico, proteção passiva, alpinismo, pintura e solda. Visual industrial em preto e vermelho, com obras reais e orçamento direto.",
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
    description:
      "Vitrine escura e dourada, coxinha em destaque, cardápio, status da loja e pedido pelo WhatsApp. Entrega a partir de R$ 2.",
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
    description:
      "Loja de camisetas de ponta a ponta: vitrine, carrinho, checkout com pagamento online, painel administrativo e pedidos atualizando em tempo real.",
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
    description:
      "Oficina com agendamento online, fila pública atualizando ao vivo e dashboard para a equipe gerenciar os atendimentos do dia.",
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
    description:
      "Cardápio digital, pedidos por mesa e PDV integrados ao controle de caixa e estoque. Painel de cozinha em tempo real e impressão de pedidos para acompanhar a operação do boteco.",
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
    description:
      "Campanhas com seleção de números, área do participante e resultados públicos. Painel administrativo para gerenciar reservas, conferir pagamentos e personalizar a identidade visual do site.",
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
    description:
      "Apresentação de serviços de montagem e manutenção industrial, com galeria de obras, vídeos e portfólio de especialidades. Contato comercial direto para transformar visitas em oportunidades de negócio.",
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
    description:
      "Cardápio digital para consultar os produtos do restaurante, montar o pedido e acompanhar seu andamento. Uma experiência de delivery pensada para facilitar a compra pelo celular.",
    tags: ["Next.js", "TypeScript", "MongoDB"],
    url: "https://www.do-cheff-rn.com.br/",
    accent: "#ff6750",
    scene: "cheff",
    screens: [
      { label: "Página do restaurante" },
      { label: "Cardápio de pizzas", phone: true },
    ],
  },
];
