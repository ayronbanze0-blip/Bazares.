'use client';
import { useCallback, useEffect } from 'react';
import { api } from '@/lib/api';
import { useLive } from '@/lib/live';

// O cliente vê o seu pedido a avançar: Recebido → Em preparação → Pronto (sem recarregar a página).
const PASSOS = [['recebido', 'Recebido'], ['preparacao', 'Em preparação'], ['pronto', 'Pronto']];

export default function Acompanhar({ pedidos, setPedidos }) {
  const chaves = pedidos.map((p) => p.chave);
  const ks = chaves.join(',');

  const aplicar = useCallback((lista) => setPedidos((cur) => cur
    .map((p) => { const n = lista.find((x) => x.chave === p.chave); return n ? { ...p, estado: n.estado } : p; })
    .filter((p) => p.estado !== 'entregue')), [setPedidos]);

  const refrescar = useCallback(async () => {
    if (!ks) return;
    const r = await api(`/pedidos/estado?chaves=${encodeURIComponent(ks)}`);
    if (r.ok) aplicar(r.data.pedidos);
  }, [ks, aplicar]);

  const ligado = useLive({ chaves, on: (ev, d) => (ev === 'pedido:estado' ? aplicar([d]) : ev === 'connect' && refrescar()) });
  useEffect(() => { refrescar(); const t = setInterval(refrescar, ligado ? 6e4 : 1e4); return () => clearInterval(t); }, [refrescar, ligado]);

  const prontos = pedidos.filter((p) => p.estado === 'pronto').length;
  useEffect(() => { if (prontos) { try { navigator.vibrate?.([200, 100, 200]); } catch {} } }, [prontos]);

  return pedidos.map((p) => {
    const i = Math.max(0, PASSOS.findIndex(([k]) => k === (p.estado === 'novo' ? 'recebido' : p.estado)));
    return (
      <div key={p.chave} className={`card trk${p.estado === 'pronto' ? ' done' : ''}`} role="status" aria-live="polite">
        <b>Pedido #{p.id} · Nº {p.mesa}</b>
        <ol className="steps">{PASSOS.map(([k, n], x) => <li key={k} className={x < i ? 'ok' : x === i ? 'on' : ''}>{n}</li>)}</ol>
        <small>{p.estado === 'pronto' ? 'O teu pedido está pronto! Já vamos levá-lo ao teu número.' : p.estado === 'preparacao' ? 'A cozinha está a preparar o teu pedido.' : 'Recebemos o teu pedido.'}</small>
      </div>
    );
  });
}
