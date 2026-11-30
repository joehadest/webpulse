import type { Metadata } from "next";
import { LojaDemo } from "@/components/modelos/loja-demo";
import { planoDoModelo } from "@/lib/modelos-plano";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Modelo de loja virtual",
  description: "Teste a loja virtual da WebPulse: a compra do cliente e o painel do lojista, com dados de exemplo.",
  alternates: { canonical: "/modelos/loja" },
};

/** O que o painel tem e esta demonstração não simula. */
const included = [
  "Categorias e produtos em destaque",
  "Várias fotos por produto",
  "Avaliações dos clientes",
  "Conta do cliente",
  "Dados da loja e modo manutenção",
];

export default async function ModeloLojaPage() {
  return <LojaDemo plan={await planoDoModelo()} included={included} />;
}
