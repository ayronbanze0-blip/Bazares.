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
