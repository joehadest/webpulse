import "./studio.css";

import { Navbar1 } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { Stats } from "@/components/stats";
import { Storefront } from "@/components/storefront";
import { Services } from "@/components/services";
import { Process } from "@/components/process";
import { Portfolio } from "@/components/portfolio";
import { TechStack } from "@/components/tech-stack";
import { Testimonials } from "@/components/testimonials";
import { Faq } from "@/components/faq";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { ScrollToTop } from "@/components/scroll-to-top";
import { Suspense } from "react";

export default function Home() {
  return (
    <main id="top" className="wp">
      <Navbar1 />
      <ScrollToTop />
      <Hero />
      <Services />
      <Portfolio />
      <Stats />
      <Process />
      <TechStack />
      <Suspense
        fallback={
          <section
            id="sistemas"
            className="wp-section"
            aria-busy="true"
            aria-label="Carregando sistemas"
          />
        }
      >
        <Storefront />
      </Suspense>
      <Testimonials />
      <Faq />
      <Contact />
      <Footer />
    </main>
  );
}
