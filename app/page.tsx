import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { TechStack } from "@/components/tech-stack";
import { Services } from "@/components/services";
import { Portfolio } from "@/components/portfolio";
import { Process } from "@/components/process";
import { Storefront } from "@/components/storefront";
import { Testimonials } from "@/components/testimonials";
import { Faq } from "@/components/faq";
import { QuoteFunnel } from "@/components/quote/quote-funnel";
import { Footer } from "@/components/footer";
import { siteConfig } from "@/lib/site-config";
import { PulseScene } from "@/components/pulse-scene";
import { BootScript } from "@/components/boot-screen";
import "./studio.css";
import "./scroll-effects.css";
import "./boot.css";

/** Página estática: pronta na borda da rede. Um preço novo aparece em até 5 min. */
export const revalidate = 300;

const title = "WebPulse — Sites e sistemas sob medida";
const description =
  "Desenvolvimento de sites, lojas virtuais e sistemas de gestão. Veja os projetos da WebPulse e monte seu orçamento online.";
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: siteConfig.name,
    url: siteConfig.url,
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#060911",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function Home() {
  return (
    <main id="top" className="landing" suppressHydrationWarning>
      <BootScript />
      <PulseScene />
      <Navbar />
      <Hero />
      <Services />
      <Portfolio />
      <Process />
      <TechStack />
      <section id="sistemas" className="plans landing-section">
        <Suspense
          fallback={
            <div
              className="plans-placeholder"
              aria-busy="true"
              aria-label="Carregando planos"
            />
          }
        >
          <Storefront />
        </Suspense>
      </section>
      <Testimonials />
      <Faq />
      <QuoteFunnel />
      <Footer />
    </main>
  );
}
