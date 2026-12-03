import type { Metadata } from 'next';

// Tela do aluno: não precisa aparecer no Google (a página do recurso é /ajudante-ia.html).
export const metadata: Metadata = {
  title: 'Ajudante IA', // o layout do site completa com "| Doceria Pedagógica"
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
