'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, msgErro } from '@/lib/api';
import { useLive } from '@/lib/live';
import { numPedido } from '@/lib/format';
import { alerta } from '@/lib/pedidos';
import { useConfirm } from './ui';
import { Button, Card, InfoCard } from './kit';

// O cliente vê o seu pedido a avançar: Recebido → Em preparação → Pronto → Entregue (sem recarregar a página).
// Enquanto está só "Recebido" pode cancelá-lo.
const PASSOS = [['recebido', 'Recebido'], ['preparacao', 'Em preparação'], ['pronto', 'Pronto'], ['entregue', 'Entregue']];

export default function Acompanhar({ pedidos, setPedidos }) {
  const [pedir, confirmar] = useConfirm();
  const [erro, setErro] = useState('');
  const chaves = pedidos.map((p) => p.chave);
  const ks = chaves.join(',');

  const aplicar = useCallback((lista) => setPedidos((cur) => cur
    .map((p) => { const n = lista.find((x) => x.chave === p.chave); return n ? { ...p, estado: n.estado, num: n.num ?? p.num, at: n.updatedAt ? new Date(n.updatedAt).getTime() : n.estado !== p.estado || !p.at ? Date.now() : p.at } : p; })), [setPedidos]);

  const refrescar = useCallback(async () => {
    if (!ks) return;
    const r = await api(`/pedidos/estado?chaves=${encodeURIComponent(ks)}`);
    if (r.ok) aplicar(r.data.pedidos);
  }, [ks, aplicar]);

  const ligado = useLive({ chaves, on: (ev, d) => (ev === 'pedido:estado' ? aplicar([d]) : ev === 'connect' && refrescar()) });
  useEffect(() => { refrescar(); const t = setInterval(refrescar, ligado ? 6e4 : 1e4); return () => clearInterval(t); }, [refrescar, ligado]);

  const prontos = pedidos.filter((p) => p.estado === 'pronto').length;
  useEffect(() => { if (prontos) { alerta(660, 2); try { navigator.vibrate?.([200, 100, 200]); } catch {} } }, [prontos]);

  async function cancelar(p) {
    if (!(await pedir({ titulo: 'Cancelar o pedido?', texto: `O pedido #${numPedido(p)} será cancelado.`, ok: 'Cancelar pedido', nao: 'Manter', perigo: true }))) return;
    setErro('');
    const r = await api('/pedidos/cancelar', { method: 'POST', body: { chave: p.chave } });
    if (r.ok) aplicar([{ chave: p.chave, estado: 'cancelado' }]); else { setErro(msgErro(r)); refrescar(); }
  }

  return <>
    {confirmar}
    {erro && <InfoCard tone="erro">{erro}</InfoCard>}
    {pedidos.map((p) => {
      if (p.estado === 'cancelado') return (
        <Card key={p.chave}  className="trk cancel" role="status">
          <b>Pedido #{numPedido(p)} cancelado</b>
          <div className="row"><Button variant="outline" size="sm"  onClick={() => setPedidos((c) => c.filter((x) => x.chave !== p.chave))}>Fechar</Button></div>
        </Card>);
      const i = Math.max(0, PASSOS.findIndex(([k]) => k === (p.estado === 'novo' ? 'recebido' : p.estado)));
      return (
        <div key={p.chave} className={`card trk${['pronto', 'entregue'].includes(p.estado) ? ' done' : ''}`} role="status" aria-live="polite">
          <b>Pedido #{numPedido(p)} · Nº {p.mesa}</b>
          <ol className="steps">{PASSOS.map(([k, n], x) => <li key={k} className={x < i ? 'ok' : x === i ? 'on' : ''}>{n}</li>)}</ol>
          <small>{p.estado === 'entregue' ? 'Pedido entregue. Bom apetite!' : p.estado === 'pronto' ? 'O teu pedido está pronto! Já vamos levá-lo ao teu número.' : p.estado === 'preparacao' ? 'A cozinha está a preparar o teu pedido.' : 'Recebemos o teu pedido.'}</small>
          {p.at && <small>Atualizado às {new Date(p.at).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}</small>}
          {p.estado === 'entregue' && <div className="row"><Button variant="outline" size="sm"  onClick={() => setPedidos((c) => c.filter((x) => x.chave !== p.chave))}>Fechar</Button></div>}
          {['recebido', 'novo'].includes(p.estado) && <div className="row"><Button variant="outline" size="sm"  onClick={() => cancelar(p)}>Cancelar pedido</Button></div>}
        </div>
      );
    })}
  </>;
}
