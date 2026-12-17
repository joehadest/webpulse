import { isPrimaryPlanSlug } from "@/lib/catalog-fallback";

/**
 * Os modelos que o plano de assinatura entrega. Cada lista descreve o que o
 * sistema de base já faz (cardápio: projeto Kabanas; loja: projeto Seu Manto).
 * Só entra aqui o que existe de verdade — cliente cobra o que está escrito.
 */

export type ModeloSlug = "cardapio" | "loja";

export type Modelo = {
  slug: ModeloSlug;
  nome: string;
  para: string;
  resumo: string;
  previa: string;
  previaAlt: string;
  cliente: string[];
  painel: string[];
};

export const MODELOS: Modelo[] = [
  {
    slug: "cardapio",
    nome: "Cardápio digital",
    para: "Bares, lanchonetes e restaurantes",
    resumo: "O cliente abre o cardápio no celular e pede da mesa. Você controla salão, caixa e estoque no painel.",
    previa: "/modelos/previa-cardapio.webp",
    previaAlt: "Tela do modelo de cardápio digital no celular",
    cliente: [
      "Cardápio no celular com fotos, busca e categorias",
      "Adicionais, observações e preço promocional",
      "Pedido enviado da mesa, com acompanhamento",
      "QR Code do cardápio e instalação como aplicativo",
    ],
    painel: [
      "Mesas e comandas",
      "Cardápio, preços e itens em falta",
      "Caixa: abertura, sangria, suprimento e fechamento",
      "Estoque, despesas e cotação com fornecedores",
      "Relatórios de faturamento e lucro",
      "Impressão em impressora térmica, com programa no computador do caixa",
      "Nome, logo e horários que você mesmo altera",
    ],
  },
  {
    slug: "loja",
    nome: "Loja virtual",
    para: "Roupas, acessórios e produtos em geral",
    resumo: "O cliente escolhe, paga pelo Mercado Pago e acompanha o pedido. Você cadastra produtos e despacha pelo painel.",
    previa: "/modelos/previa-loja.webp",
    previaAlt: "Tela do modelo de loja virtual no celular",
    cliente: [
      "Catálogo com fotos, categorias e filtros",
      "Escolha de cor, tamanho e quantidade",
      "Pagamento pelo Mercado Pago, na conta do lojista",
      "Conta do cliente com “Meus pedidos”",
      "Avaliações nos produtos",
    ],
    painel: [
      "Produtos com várias fotos, tamanhos, cores e estoque",
      "Categorias e produtos em destaque",
      "Pedidos: pendente, pago, enviado ou cancelado",
      "Avaliações dos clientes",
      "Dados da loja e modo manutenção",
    ],
  },
];

/**
 * Descrição exibida para os Planos WebPulse (cobre site mais simples e
 * site/sistema com banco de dados, além dos modelos de cardápio e loja).
 */
export function descricaoDoProduto(product: { slug: string; description: string }) {
  if (!isPrimaryPlanSlug(product.slug)) return product.description;
  return "Plano mensal ou anual para site mais simples ou com banco de dados — incluindo modelos prontos de cardápio digital e loja virtual com painel de gestão.";
}
