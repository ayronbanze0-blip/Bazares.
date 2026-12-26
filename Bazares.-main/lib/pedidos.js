import { fmt, hora, numPedido } from './format';
// Estados e utilitários partilhados entre o painel, a cozinha e o acompanhamento do cliente.
export { hora, minutos, numPedido, estadoBase, ativo } from './format';
export const EST = { recebido: 'Recebido', novo: 'Recebido', preparacao: 'Em preparação', pronto: 'Pronto', entregue: 'Entregue', cancelado: 'Cancelado' };
export const NEXT = { recebido: 'Iniciar preparação', novo: 'Iniciar preparação', preparacao: 'Marcar pronto', pronto: 'Entregar' };
export const ATRASO = 15; // minutos até um pedido ser considerado atrasado

// Um único AudioContext, desbloqueado no primeiro toque (os browsers bloqueiam som sem interação).
let ctx;
const audio = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
if (typeof window !== 'undefined') addEventListener('pointerdown', () => { try { audio().resume(); } catch {} }, { once: true });
export function alerta(freq = 880, vezes = 1) {
  try { const c = audio(); for (let i = 0; i < vezes; i++) { const o = c.createOscillator(), t = c.currentTime + i * 0.35; o.frequency.value = freq; o.connect(c.destination); o.start(t); o.stop(t + 0.25); } } catch {}
}

// Talão para impressora (58/80 mm). Só usa textContent: nomes e observações nunca são lidos como HTML.
export function talao(p, loja) {
  // iframe oculto em vez de window.open: assim a impressão automática não é travada pelo bloqueador de pop-ups.
  const f = document.createElement('iframe');
  f.setAttribute('aria-hidden', 'true');
  f.style.cssText = 'position:fixed;width:0;height:0;border:0';
  document.body.appendChild(f);
  const w = f.contentWindow;
  if (!w) { f.remove(); return false; }
  const linhas = p.itens.flatMap((i) => [`${i.qty}× ${i.nome}  ${fmt(i.preco * i.qty)}`, ...(i.mods || i.det || []).map((m) => `   ${m}`)]);
  const pre = w.document.createElement('pre');
  pre.style.cssText = 'font:13px monospace;white-space:pre-wrap;margin:0';
  pre.textContent = [loja, `Pedido #${numPedido(p)} · Nº ${p.mesa}`, hora(p.createdAt), '', ...linhas, ...(p.obs ? ['', `Obs.: ${p.obs}`] : []), '', `Total: ${fmt(p.total)}`].join('\n');
  w.document.body.appendChild(pre);
  w.focus(); w.print();
  setTimeout(() => f.remove(), 60000);
  return true;
}
