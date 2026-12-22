import { hora, numPedido } from '@/lib/pedidos';
import { PreviewViz } from './preview/Preview';
import { OrderCard } from './kit';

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
    <OrderCard numero={numPedido(p)} mesa={p.mesa} estado={p.estado} criadoEm={p.createdAt} hora={hora(p.createdAt)} total={p.total}
      corpo={<div className="k-ord__c"><Desenhos p={p} /><div className="ki"><Itens p={p} /></div></div>} acoes={children} />
  );
}
