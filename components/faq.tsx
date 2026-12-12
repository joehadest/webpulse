"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Chapter, Sculpture } from "./chapter";
import { whatsappLink } from "@/lib/site-config";
import { ArrowUpRight } from "lucide-react";

const faqs = [
  {
    question: "Quanto custa um site ou sistema?",
    answer:
      "No site você monta o orçamento respondendo o questionário. Landing / site: R$ 120/mês, ou R$ 1.200 à vista com 6 meses de manutenção grátis. Sistema com banco (delivery, painéis, pedidos): R$ 120/mês ou R$ 1.200/ano. O Gestão Pro pronto você assina direto na loja, pelos mesmos valores.",
  },
  {
    question: "Qual é o prazo de entrega?",
    answer:
      "Depois do pagamento, o projeto sob medida fica pronto em até 2 semanas. Não fica no ar na hora — o pagamento reserva o trabalho e eu construo com base no brief que você enviou.",
  },
  {
    question: "Eu consigo editar o conteúdo depois?",
    answer:
      "Sim, quando faz sentido para o projeto eu entrego um painel administrativo para você trocar textos, fotos, produtos e preços sozinho. Na entrega eu faço um treinamento mostrando como usar cada parte.",
  },
  {
    question: "O site fica no meu nome?",
    answer:
      "Fica. O domínio é registrado no seu nome, as contas de hospedagem são suas e o código-fonte é entregue para você. Nada fica preso comigo — se um dia quiser trocar de desenvolvedor, você leva tudo.",
  },
  {
    question: "Tem suporte depois da entrega?",
    answer:
      "Tem. No site pago à vista, os 6 primeiros meses de manutenção são grátis; depois, cada manutenção custa R$ 120, pedida pelo WhatsApp, sem cobrança automática.",
  },
  {
    question: "Como funciona o pagamento?",
    answer:
      "Você descreve a ideia no questionário, vê o valor e paga no site pelo Mercado Pago (com login). Antes de pagar você escolhe o plano: mensal, anual (sistema) ou à vista (site). Também dá para mandar o resumo no WhatsApp se preferir conversar antes.",
  },
  {
    question: "Você atende fora da minha cidade?",
    answer:
      "Atendo o Brasil inteiro. Todo o processo é remoto — reuniões por vídeo ou WhatsApp, previews por link e entrega online. A distância não muda nada no resultado.",
  },
  {
    question: "Meu site vai aparecer no Google?",
    answer:
      "Todos os projetos saem com a base técnica de SEO pronta: carregamento rápido, estrutura correta, versão mobile e dados para o Google entender suas páginas. Isso é o alicerce — posicionamento também depende de conteúdo e tempo, e eu oriento você sobre isso.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="wp-section">
      <div className="wp-wrap wp-duo">
        <div>
          <Chapter index="07" label="Dúvidas">
            Perguntas <br />
            <em>frequentes.</em>
          </Chapter>
          <a
            className="wp-link"
            href={whatsappLink(
              "Olá! Estou no site da WebPulse e fiquei com uma dúvida.",
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            Tirar uma dúvida pelo WhatsApp <ArrowUpRight size={17} />
          </a>
          <Sculpture pose="faq" />
        </div>
        <Accordion type="single" collapsible className="wp-list">
          {faqs.map((f) => (
            <AccordionItem key={f.question} value={f.question}>
              <AccordionTrigger>{f.question}</AccordionTrigger>
              <AccordionContent>{f.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
