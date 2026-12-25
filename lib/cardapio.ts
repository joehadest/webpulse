/** Cardápio de exemplo: o modelo completo (/modelos/cardapio) e o pedido ao vivo da home usam os mesmos itens e preços. */

export type Option = { id: string; name: string; price: number };
export type Group = { id: string; name: string; required?: boolean; max: number; options: Option[] };
export type Product = {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  promo?: number;
  available: boolean;
  groups?: Group[];
};

const options = (list: [string, number][]): Option[] => list.map(([name, price]) => ({ id: name, name, price }));

const burgerGroups: Group[] = [
  { id: "ponto", name: "Ponto da carne", required: true, max: 1, options: options([["Ao ponto", 0], ["Bem passado", 0]]) },
  { id: "extras", name: "Adicionais", max: 3, options: options([["Bacon", 400], ["Cheddar", 300], ["Ovo", 250]]) },
];

export const CATEGORIES = ["Lanches", "Porções", "Bebidas", "Sobremesas"];

export const PRODUCTS: Product[] = [
  { id: "burger", category: "Lanches", name: "X-Pulse", description: "Pão tostado, carne de 150 g, queijo, alface e tomate.", price: 2490, available: true, groups: burgerGroups },
  { id: "duplo", category: "Lanches", name: "X-Pulse Duplo", description: "Duas carnes, queijo em dobro, alface e tomate.", price: 3290, promo: 2990, available: true, groups: burgerGroups },
  { id: "fritas", category: "Porções", name: "Batata frita", description: "Crocante e sequinha.", price: 1800, available: true, groups: [{ id: "tam", name: "Tamanho", required: true, max: 1, options: options([["Média", 0], ["Grande", 800]]) }] },
  { id: "aneis", category: "Porções", name: "Anéis de cebola", description: "Empanados, com molho da casa.", price: 1990, available: true },
  { id: "refri", category: "Bebidas", name: "Refrigerante 400 ml", description: "Bem gelado.", price: 700, available: true, groups: [{ id: "sabor", name: "Sabor", required: true, max: 1, options: options([["Cola", 0], ["Guaraná", 0], ["Limão", 0]]) }] },
  { id: "suco", category: "Bebidas", name: "Suco de laranja", description: "Feito na hora.", price: 950, available: true },
  { id: "chopp", category: "Bebidas", name: "Chopp 400 ml", description: "Caneca gelada.", price: 1100, available: true },
  { id: "pudim", category: "Sobremesas", name: "Pudim", description: "Com calda de caramelo.", price: 1000, available: true },
  { id: "sundae", category: "Sobremesas", name: "Sundae", description: "Três bolas e cereja.", price: 1400, available: true, groups: [{ id: "calda", name: "Cobertura", required: true, max: 1, options: options([["Chocolate", 0], ["Morango", 0], ["Caramelo", 0]]) }] },
];

export const image = (id: string) => `/modelos/${id}.webp`;
export const priceOf = (product: Product) => product.promo ?? product.price;

/** Vendas de exemplo já feitas no dia, antes dos pedidos da demonstração. */
export const BASE_SALES = { total: 128450, orders: 31, sold: { chopp: 42, burger: 27, fritas: 19, refri: 18, pudim: 8 } as Record<string, number> };
