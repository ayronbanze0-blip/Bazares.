import { Bricolage_Grotesque, DM_Sans } from 'next/font/google';
import './globals.css';

const head = Bricolage_Grotesque({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--f-head' });
const body = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--f-body' });

export const metadata = {
  title: 'doI — O teu restaurante. Uma nova experiência.',
  description: 'Digitaliza o teu cardápio, recebe pedidos e permite que cada cliente personalize os seus pratos. Plataforma para restaurantes em Moçambique.',
  openGraph: { title: 'doI — O teu restaurante. Uma nova experiência.', description: 'Digitaliza o teu cardápio, recebe pedidos e permite que cada cliente personalize os seus pratos.', type: 'website', locale: 'pt_MZ' },
};
export const viewport = { themeColor: '#f7f8fa' };

export default function Layout({ children }) {
  return <html lang="pt-MZ" className={`${head.variable} ${body.variable}`}><body>{children}</body></html>;
}
