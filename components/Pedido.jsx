import { fmt } from '@/lib/format';
import { hora, numPedido } from '@/lib/pedidos';
import { PreviewViz } from './preview/Preview';

// Itens de um pedido (com personalizações e observações). Usado no painel e na cozinha.
// Os itens personalizados mostram o que mudou face à receita e, com `desenho`, a ilustração do prato pedido.
export function Itens({ p }) {
  return <>
    {p.itens.map((i, k) => <span key={k} className="it">{i.qty}× {i.nome}
      {i.mods?.length ? <small className="mods">{i.mods.join(' · ')}</small> : i.det && <small className="det">{i.det.join(', ')}</small>}</span>)}
    {p.obs && <small className="det obs-k">Obs.: {p.obs}</small>}
  </>;
}

// Miniaturas do que foi pedido (só dos itens personalizados com desenho).
export function Desenhos({ p, grande }) {
  const l = p.itens.filter((i) => i.viz?.length);
  return l.length ? <>{l.map((i, k) => <span key={k} className={`mini${grande ? ' g' : ''}`}><PreviewViz viz={i.viz} estilo={i.estilo} /></span>)}</> : null;
}

export function Linha({ p, children }) {
  return (
    <div className="card ord">
      <div className="pedido"><Desenhos p={p} /><div><b>#{numPedido(p)} · Nº {p.mesa}</b> <small>{hora(p.createdAt)}</small><br /><Itens p={p} /></div></div>
      <div className="rt"><b>{fmt(p.total)}</b>{children}</div>
    </div>
  );
}
