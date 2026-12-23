import Script from "next/script";

// Aviso de cookies e medição. O aviso, a escolha e o carregamento do Google Analytics/Clarity ficam em
// /js/dp-analytics.js, o mesmo arquivo usado pelas páginas estáticas: a escolha vale para o site inteiro.
export default function CookieBanner() {
  return <Script src="/js/dp-analytics.js" strategy="afterInteractive" />;
}
