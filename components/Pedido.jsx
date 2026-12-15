import { fmt } from '@/lib/demo';
import { hora } from '@/lib/pedidos';

// Itens de um pedido (com personalizações e observações). Usado no painel e na cozinha.
export function Itens({ p }) {
  return <>
    {p.itens.map((i, k) => <span key={k} className="it">{i.qty}× {i.nome}{i.det && <small className="det">{i.det.join(', ')}</small>}</span>)}
    {p.obs && <small className="det obs-k">Obs.: {p.obs}</small>}
  </>;
}

export function Linha({ p, children }) {
  return (
    <div className="card ord">
      <div><b>#{p.id} · Nº {p.mesa}</b> <small>{hora(p.createdAt)}</small><br /><Itens p={p} /></div>
      <div className="rt"><b>{fmt(p.total)}</b>{children}</div>
    </div>
  );
}
