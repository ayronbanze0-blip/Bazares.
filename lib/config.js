// Configuração pública (variáveis NEXT_PUBLIC_*). Nada de segredos aqui.
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://doi.doimz.workers.dev').replace(/\/$/, '');
// Suporte (WhatsApp) e número de pagamento. Podem ser mudados por variável sem alterar o código.
export const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP || '258846761897').replace(/\D/g, '');
export const PAGAMENTO = (process.env.NEXT_PUBLIC_PAGAMENTO || '846761897').replace(/\D/g, '');
// Ligação de WhatsApp com mensagem pronta; null se o número não estiver configurado.
export const wa = (texto) => (WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}` : null);
