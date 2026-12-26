// Funções puras (sem dependências) partilhadas pelo painel, pela cozinha e pelo cliente.
export const fmt = (n) => Number(n).toLocaleString('pt-PT') + ' MT';
export const hora = (d) => new Date(d).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
export const minutos = (p, agora = Date.now()) => Math.floor((agora - new Date(p.createdAt)) / 6e4);
// Número que o cliente e a cozinha veem: sequencial por restaurante (num); pedidos antigos usam o id.
export const numPedido = (p) => p.num ?? p.id;
export const estadoBase = (e) => (e === 'novo' ? 'recebido' : e);
export const ativo = (p) => !['entregue', 'cancelado'].includes(p.estado);
// Hora (0–23) de um instante no fuso do restaurante.
export const horaEm = (d, tz = 'Africa/Maputo') => Number(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hourCycle: 'h23' }).format(new Date(d)));
export const diaCurto = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7);
