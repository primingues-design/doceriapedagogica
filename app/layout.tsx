import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import CookieBanner from "./components/CookieBanner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://doceriapedagogica.com"),
  title: {
    default: "IA para Professores: atividades e planos de aula | Doceria Pedagógica",
    template: "%s | Doceria Pedagógica",
  },
  description:
    "Doceria Pedagógica é a plataforma de IA para professores: gere atividades, avaliações, planos de aula e jogos alinhados à BNCC em segundos, prontos para imprimir.",
  keywords: [
    "ia para professores",
    "inteligência artificial para professores",
    "plataforma de ia para professores",
    "atividades pedagógicas",
    "plano de aula",
    "BNCC",
    "inteligência artificial",
    "materiais para professores",
    "atividades para imprimir",
    "educação infantil",
    "fundamental",
    "cruzadinha",
    "caça-palavras",
  ],
  authors: [{ name: "Doceria Pedagógica" }],
  openGraph: {
    title: "Doceria Pedagógica — a plataforma de IA para professores",
    description:
      "Atividades, avaliações, planos de aula e jogos alinhados à BNCC em segundos, prontos para imprimir.",
    url: "https://doceriapedagogica.com",
    siteName: "Doceria Pedagógica",
    locale: "pt_BR",
    type: "website",
    // imagem que aparece ao compartilhar o link (WhatsApp, Facebook…)
    images: [{ url: "/og/doceria.jpg", width: 1200, height: 630, alt: "Doceria Pedagógica — materiais prontos para imprimir" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Doceria Pedagógica — Atividades com IA para Professores",
    description:
      "Planos de aula, atividades e jogos pedagógicos prontos em segundos.",
    images: ["/og/doceria.jpg"],
  },
  verification: {
    google: "FqfYkNg6Cv9BtVUeRa9YRylylOHduILeGaI2WWSTEQg",
  },
  other: {
    "p:domain_verify": "5c3d58fde501e6299a87f3454a4ea932",
  },
};

export const viewport: Viewport = { colorScheme: "only light" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <CookieBanner />
        <Script src="/js/dp-auth.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
