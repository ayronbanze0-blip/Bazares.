import { SITE } from '@/lib/config';

export const dynamic = 'force-static';
export default function robots() {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/painel', '/cozinha', '/admin'] }, sitemap: `${SITE}/sitemap.xml` };
}
