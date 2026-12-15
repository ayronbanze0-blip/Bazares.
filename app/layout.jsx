import './globals.css';

const FONTS = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700;800&family=DM+Sans:wght@400;500;700&display=swap';

export const metadata = {
  title: 'doI — O teu restaurante. Uma nova experiência.',
  description: 'Digitaliza o teu cardápio, recebe pedidos e permite que cada cliente personalize os seus pratos. Plataforma para restaurantes em Moçambique.',
  openGraph: { title: 'doI — O teu restaurante. Uma nova experiência.', description: 'Digitaliza o teu cardápio, recebe pedidos e permite que cada cliente personalize os seus pratos.', type: 'website', locale: 'pt_MZ' },
};
export const viewport = { themeColor: '#f7f8fa' };

export default function Layout({ children }) {
  return (
    <html lang="pt-MZ">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTS} />
      </head>
      <body>{children}</body>
    </html>
  );
}
