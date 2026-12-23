import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";
import "./motion.css";
import "./experience.css";
import { Atmosphere } from "@/components/atmosphere";

const manrope = localFont({
  src: "../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-sans",
  display: "swap",
});

/**
 * Mono só para índices, rótulos e números — o "sotaque" técnico da marca.
 *
 * Vem do pacote @fontsource (arquivo versionado no npm), não do Google Fonts:
 * no build da Vercel o Google devolveu uma URL sem extensão para a JetBrains
 * Mono e o next/font 14.2 quebrou ao processá-la. Local = build determinístico.
 */
const mono = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-mono",
  display: "swap",
  fallback: ["ui-monospace", "Consolas", "monospace"],
});

const title = "WebPulse — Software sob medida, sites e lojas virtuais";
const description =
  "Desenvolvimento de sites institucionais, e-commerces e sistemas de gestão sob medida. Design exclusivo, código próprio e prazo fechado antes de começar.";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.name,
  title: {
    default: title,
    template: "%s | WebPulse",
  },
  description,
  keywords: [
    "criação de sites",
    "desenvolvimento web",
    "desenvolvedor full-stack",
    "sistema de gestão",
    "e-commerce",
    "landing page",
    "Next.js",
    "site profissional",
    "WebPulse",
  ],
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  appleWebApp: {
    title: "WebPulse",
    capable: true,
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#04070d",
  colorScheme: "dark",
  viewportFit: "cover",
};

/** Ajuda o Google a mostrar o negócio como prestador de serviço nos resultados. */
const structuredData = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: siteConfig.name,
  description,
  url: siteConfig.url,
  logo: new URL("/logo/pulse-512.png", siteConfig.url).href,
  telephone: `+${siteConfig.whatsapp}`,
  areaServed: { "@type": "Country", name: "Brasil" },
  serviceType: [
    "Desenvolvimento de sites",
    "Desenvolvimento de sistemas web",
    "E-commerce",
    "Manutenção de sites",
  ],
  sameAs: [
    `https://instagram.com/${siteConfig.instagram}`,
    `https://github.com/${siteConfig.github}`,
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${mono.variable}`}
    >
      <head>
        {/* Keep file-based icons and their content hashes, including Apple Touch. */}
        <link rel="mask-icon" href="/logo/pulse-mask.svg" color="#057da9" />
      </head>
      <body className="font-sans antialiased bg-background min-h-[100svh]">
        <Atmosphere />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
