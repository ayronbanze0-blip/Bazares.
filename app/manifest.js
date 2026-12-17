export const dynamic = 'force-static';
export default function manifest() {
  return {
    name: 'doI — pedidos digitais para restaurantes', short_name: 'doI', lang: 'pt-MZ', start_url: '/', display: 'standalone',
    background_color: '#0a0a0c', theme_color: '#0a0a0c',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }, { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  };
}
