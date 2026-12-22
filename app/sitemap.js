import { SITE } from '@/lib/config';

export const dynamic = 'force-static';
export default function sitemap() {
  const agora = new Date('2026-12-15');
  return ['/', '/registo', '/login', '/termos', '/privacidade', '/cardapio?id=demo'].map((p) => ({ url: SITE + p, lastModified: agora }));
}
