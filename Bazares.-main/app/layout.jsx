import { Inter } from 'next/font/google';
import './globals.css';
import './kit.css';
import './pro.css';
import { SITE } from '@/lib/config';

// Fontes servidas pelo próprio site (sem pedido bloqueante ao Google Fonts).
// Inter nos títulos, nos números e no texto corrido.
const head = Inter({ subsets: ['latin'], variable: '--f-head', display: 'swap' });
const body = Inter({ subsets: ['latin'], variable: '--f-body', display: 'swap' });

const titulo = 'doI — O teu restaurante. Uma nova experiência.';
const descricao = 'Digitaliza o teu cardápio, recebe pedidos e permite que cada cliente personalize os seus pratos. Plataforma para restaurantes em Moçambique.';

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: titulo, template: '%s' },
  description: descricao,
  applicationName: 'doI',
  openGraph: { title: titulo, description: descricao, type: 'website', locale: 'pt_MZ', siteName: 'doI' },
  twitter: { card: 'summary_large_image', title: titulo, description: descricao },
};
export const viewport = { themeColor: '#ffffff', colorScheme: 'light', width: 'device-width', initialScale: 1 };

export default function Layout({ children }) {
  return (
    <html lang="pt-MZ" className={`${head.variable} ${body.variable}`}>
      <body><a className="skip" href="#conteudo">Saltar para o conteúdo</a>{children}</body>
    </html>
  );
}
