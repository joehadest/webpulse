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
  FREE_MAINTENANCE_MONTHS,
  MAINTENANCE_CENTS,
  DELIVERY_WEEKS,
  formatBRLFromCents,
} from "@/lib/quote-engine";

const faqs = [
  {
    question: "Quanto custa um site ou sistema?",
    answer: `Um site institucional custa ${priceText(priceFor("landing"))} ou ${priceText(priceFor("landing", "annual"))}. Para sistemas com banco de dados, você pode escolher entre ${priceText(priceFor("system"))} e ${priceText(priceFor("system", "annual"))}. No orçamento, você confere qual opção atende ao seu projeto.`,
  },
  {
    question: "Quando começa a contar o prazo?",
    answer: `O pagamento confirma o início do trabalho. A entrega de um projeto sob medida leva até ${DELIVERY_WEEKS} semanas. Usamos as informações que você enviou no orçamento e compartilhamos uma prévia durante o desenvolvimento.`,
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
    answer: `O pagamento à vista do site inclui ${FREE_MAINTENANCE_MONTHS} meses de manutenção. Depois desse período, cada manutenção avulsa custa ${formatBRLFromCents(MAINTENANCE_CENTS)}. Você solicita pelo WhatsApp, sem renovação automática.`,
  },
  {
    question: "Preciso pagar para pedir um orçamento?",
    answer:
      "Você pode consultar os preços e enviar o resumo pelo WhatsApp antes de contratar. Para pagar pelo site, escolha o plano, entre na sua conta e conclua pelo Mercado Pago.",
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
