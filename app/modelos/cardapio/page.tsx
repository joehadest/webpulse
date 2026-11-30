import type { Metadata } from "next";
import { CardapioDemo } from "@/components/modelos/cardapio-demo";
import { planoDoModelo } from "@/lib/modelos-plano";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Modelo de cardápio digital",
  description: "Teste o cardápio digital da WebPulse: o pedido do cliente e o painel do dono, com dados de exemplo.",
  alternates: { canonical: "/modelos/cardapio" },
};

/** O que o painel tem e esta demonstração não simula. */
const included = [
  "Mesas e comandas",
  "Caixa: abertura, sangria, suprimento e fechamento",
  "Estoque, despesas e cotação com fornecedores",
  "Relatórios de faturamento e lucro",
  "Impressão em impressora térmica",
  "QR Code do cardápio",
  "Nome, logo e horários que você mesmo altera",
];

export default async function ModeloCardapioPage() {
  return <CardapioDemo plan={await planoDoModelo()} included={included} />;
}
