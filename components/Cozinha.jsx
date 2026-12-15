'use client';
import { Logo } from './Ico';
import { Itens } from './Pedido';
import { usePedidos } from '@/lib/usePedidos';
import { ATRASO, NEXT, hora, minutos } from '@/lib/pedidos';

// DOI Kitchen: três colunas (recebido → em preparação → pronto), botões grandes para tablet.
const COLS = [['recebido', 'Recebido'], ['preparacao', 'Em preparação'], ['pronto', 'Pronto']];

export default function Cozinha({ user }) {
  const { db, erro, ligado, patch } = usePedidos(false);
  if (!db) return <p className="wrap" style={{ padding: 40 }}>{erro || 'A carregar…'}</p>;

  const est = (p) => (p.estado === 'novo' ? 'recebido' : p.estado); // pedidos antigos
  const feitos = db.pedidos.filter((p) => p.estado === 'entregue').slice(-15).reverse();

  return (
    <div className="app kt">
      <div className="top"><Logo /><b className="sp">{user.restaurante} · Cozinha</b>
        <span className={`live${ligado ? ' on' : ''}`}>{ligado ? 'Ao vivo' : 'A reconectar'}</span>
        <a className="btn btn-g btn-sm" href="/painel">Painel</a></div>
      {erro && <p className="msg" role="alert" style={{ margin: 12 }}>{erro}</p>}
      <main className="kb">
        {COLS.map(([k, nome]) => {
          const lista = db.pedidos.filter((p) => est(p) === k);
          return (
            <section key={k} className={`kc ${k}`} aria-label={nome}>
              <h2>{nome} <span>{lista.length}</span></h2>
              {lista.map((p) => {
                const m = minutos(p), atrasado = k !== 'pronto' && m >= ATRASO;
                return (
                  <article key={p.id} className={`card kcard${atrasado ? ' late' : ''}`}>
                    <div className="kh"><b className="kn">Nº {p.mesa}</b><span>#{p.id}</span><small>{hora(p.createdAt)} · {m} min</small></div>
                    {atrasado && <span className="badge late">Atrasado</span>}
                    <div className="ki"><Itens p={p} /></div>
                    <button className={`btn ${k === 'pronto' ? 'btn-g' : 'btn-p'} kbtn`} onClick={() => patch({ kind: 'pedido', id: p.id })}>{k === 'pronto' ? 'Entregue' : NEXT[k]}</button>
                  </article>
                );
              })}
              {!lista.length && <p className="empty">Sem pedidos</p>}
            </section>
          );
        })}
      </main>
      {feitos.length > 0 && <details className="wrap kdone"><summary><b>Concluídos recentemente</b></summary>
        {feitos.map((p) => <div className="ord" key={p.id}><span>#{p.id} · Nº {p.mesa} · {p.itens.map((i) => `${i.qty}× ${i.nome}`).join(', ')}</span><small>{hora(p.createdAt)}</small></div>)}
      </details>}
    </div>
  );
}
