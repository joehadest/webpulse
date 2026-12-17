"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { whatsappLink } from "@/lib/site-config";
import { ArrowUpRight } from "lucide-react";

import {
  priceFor,
  priceText,
  DELIVERY_WEEKS,
} from "@/lib/quote-engine";

const faqs = [
  {
    question: "Quanto custa um site ou sistema?",
    answer: `Nos Planos WebPulse, o investimento é ${priceText(priceFor("landing", "monthly"))} no plano mensal ou ${priceText(priceFor("landing", "annual"))} no plano anual — válido para sites mais simples e sites ou sistemas com banco de dados. Para projetos sob medida (sites com animações 3D, landing pages exclusivas e projetos especiais), o valor é a combinar conforme o escopo.`,
  },
  {
    question: "Quando começa a contar o prazo?",
    answer: `Nos Planos WebPulse, o pagamento confirma o início do trabalho e a entrega leva até ${DELIVERY_WEEKS} semanas, com prévia durante o desenvolvimento. Em projetos sob medida, definimos prazo e valor juntos após analisar o briefing.`,
  },
  {
    question: "Posso atualizar as informações sem pedir ajuda?",
    answer:
      "Se você precisa alterar preços, fotos ou produtos com frequência, indique isso no orçamento. Podemos incluir um painel de edição e mostrar como usá-lo na entrega.",
  },
  {
    question: "Com quem ficam o domínio e o código?",
    answer:
      "Nos projetos sob medida, o domínio e as contas de hospedagem ficam em seu nome. Você recebe os acessos e o código-fonte e pode levar o projeto para outra equipe.",
  },
  {
    question: "Como funciona a manutenção do site?",
    answer:
      "Nos Planos WebPulse (mensal ou anual), a manutenção e o suporte estão incluídos enquanto a assinatura estiver ativa — e você pode cancelar a renovação pelo painel quando quiser. Em projetos sob medida, combinamos o formato de suporte conforme o projeto.",
  },
  {
    question: "Preciso pagar para pedir um orçamento?",
    answer:
      "Não. Você pode montar seu orçamento e enviar o resumo pelo WhatsApp antes de contratar. Nos Planos WebPulse, se quiser agilizar, também dá para assinar direto pelo site via Mercado Pago.",
  },
  {
    question: "É possível contratar de outra cidade?",
    answer:
      "Atendemos todo o Brasil. Usamos vídeo ou WhatsApp para conversar e um link privado para você testar o projeto no seu dispositivo.",
  },
  {
    question: "Como o site poderá ser encontrado no Google?",
    answer:
      "Preparamos a estrutura das páginas, os dados para os buscadores e a versão para celular. A posição nos resultados também depende do conteúdo e das buscas do seu público.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="landing-section">
      <div className="landing-wrap landing-split">
        <div>
          <p className="landing-label">Dúvidas</p>
          <h2 className="landing-heading">
            Perguntas frequentes<span>.</span>
          </h2>
          <a
            className="landing-link"
            href={whatsappLink(
              "Olá! Estou no site da WebPulse e fiquei com uma dúvida.",
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            Falar no WhatsApp <ArrowUpRight size={17} />
          </a>
        </div>
        <Accordion type="single" collapsible className="questions">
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
