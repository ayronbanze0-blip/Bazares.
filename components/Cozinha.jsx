'use client';
import Link from 'next/link';
import { Logo } from './Ico';
import { Desenhos, Itens } from './Pedido';
import { Carregando, useConfirm, useToast } from './ui';
import { usePedidos } from '@/lib/usePedidos';
import { ATRASO, NEXT, hora, minutos, numPedido, estadoBase } from '@/lib/pedidos';
import { logout, msgErro } from '@/lib/api';

// doI Kitchen: três colunas (recebido → em preparação → pronto), botões grandes para tablet.
const COLS = [['recebido', 'Recebido'], ['preparacao', 'Em preparação'], ['pronto', 'Pronto']];

export default function Cozinha({ user }) {
  const { db, erro, ligado, patch } = usePedidos(false);
  const [pedir, confirmar] = useConfirm();
  const [avisar, aviso] = useToast();
  if (!db) return <Carregando erro={erro} />;

  const feitos = db.pedidos.filter((p) => p.estado === 'entregue').slice(-15).reverse();
  const acao = async (b) => { const r = await patch(b); if (!r.ok) avisar(msgErro(r)); else avisar(b.estado === 'cancelado' ? 'Pedido cancelado.' : 'Pedido actualizado.', true); };
  const cancelar = async (p) => { if (await pedir({ titulo: `Cancelar o pedido #${numPedido(p)}?`, texto: `Nº ${p.mesa} · o cliente é avisado.`, ok: 'Cancelar pedido', nao: 'Manter', perigo: true })) acao({ kind: 'pedido', id: p.id, estado: 'cancelado' }); };

  return (
    <div className="app kt">
      {confirmar}{aviso}
      <div className="top"><Logo claro /><b className="sp">{user.restaurante} · Cozinha</b>
        <span className={`live${ligado ? ' on' : ''}`}>{ligado ? 'Ao vivo' : 'A reconectar'}</span>
        {user.role !== 'cozinha' && <Link className="btn btn-g btn-sm" href="/painel">Painel</Link>}
        <button className="btn btn-g btn-sm" onClick={logout}>Sair</button></div>
      {erro && <p className="msg" role="alert" style={{ margin: 12 }}>{erro}</p>}
      <main className="kb" id="conteudo">
        {COLS.map(([k, nome]) => {
          const lista = db.pedidos.filter((p) => estadoBase(p.estado) === k);
          return (
            <section key={k} className={`kc ${k}`} aria-label={nome}>
              <h2>{nome} <span>{lista.length}</span></h2>
              {lista.map((p) => {
                const m = minutos(p), atrasado = k !== 'pronto' && m >= ATRASO;
                return (
                  <article key={p.id} className={`card kcard${atrasado ? ' late' : ''}`}>
                    <div className="kh"><b className="kn">Nº {p.mesa}</b><span>#{numPedido(p)}</span><small>{hora(p.createdAt)} · {m} min</small></div>
                    {atrasado && <span className="badge late">Atrasado</span>}
                    <div className="kcorpo"><Desenhos p={p} grande /><div className="ki"><Itens p={p} /></div></div>
                    <button className={`btn ${k === 'pronto' ? 'btn-g' : 'btn-p'} kbtn`} onClick={() => acao({ kind: 'pedido', id: p.id, de: p.estado })}>{k === 'pronto' ? 'Entregue' : NEXT[k]}</button>
                    <button className="lnk kcancel" onClick={() => cancelar(p)}>Cancelar pedido</button>
                  </article>
                );
              })}
              {!lista.length && <p className="empty">Sem pedidos</p>}
            </section>
          );
        })}
      </main>
      {feitos.length > 0 && <details className="wrap kdone"><summary><b>Concluídos recentemente</b></summary>
        {feitos.map((p) => <div className="ord" key={p.id}><span>#{numPedido(p)} · Nº {p.mesa} · {p.itens.map((i) => `${i.qty}× ${i.nome}`).join(', ')}</span><small>{hora(p.createdAt)}</small></div>)}
      </details>}
    </div>
  );
}
