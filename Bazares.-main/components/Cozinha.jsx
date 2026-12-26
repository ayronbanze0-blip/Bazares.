'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Logo } from './Ico';
import { Desenhos, Itens } from './Pedido';
import { Carregando, useConfirm, useToast } from './ui';
import { usePedidos } from '@/lib/usePedidos';
import { ATRASO, NEXT, hora, minutos, numPedido, estadoBase, talao } from '@/lib/pedidos';
import { logout, msgErro } from '@/lib/api';
import { Badge, Button, InfoCard, OrderCard } from './kit';

// doI Kitchen: três colunas (recebido → em preparação → pronto), botões grandes para tablet.
const COLS = [['recebido', 'Recebido'], ['preparacao', 'Em preparação'], ['pronto', 'Pronto']];

export default function Cozinha({ user }) {
  const { db, erro, ligado, patch } = usePedidos(false);
  const [pedir, confirmar] = useConfirm();
  const [avisar, aviso] = useToast();
  const [auto, setAuto] = useState(false);
  const vistos = useRef(null);
  useEffect(() => { try { setAuto(localStorage.getItem('doi-auto-imprimir') === '1'); } catch {} }, []);
  // Imprime só os pedidos que chegam depois de o ecrã abrir (nunca os que já lá estavam).
  useEffect(() => {
    if (!db) return;
    if (vistos.current && auto) db.pedidos.filter((p) => estadoBase(p.estado) === 'recebido' && !vistos.current.has(p.id)).forEach((p) => talao(p, user.restaurante));
    vistos.current = new Set([...(vistos.current || []), ...db.pedidos.map((p) => p.id)]);
  }, [db, auto, user.restaurante]);
  const mudarAuto = () => { const v = !auto; setAuto(v); try { localStorage.setItem('doi-auto-imprimir', v ? '1' : '0'); } catch {} };
  if (!db) return <Carregando erro={erro} />;

  const feitos = db.pedidos.filter((p) => p.estado === 'entregue').slice(-15).reverse();
  const atrasados = db.pedidos.filter((p) => ['recebido', 'preparacao'].includes(estadoBase(p.estado)) && minutos(p) >= ATRASO).length;
  const acao = async (b) => { const r = await patch(b); if (!r.ok) avisar(msgErro(r)); else avisar(b.estado === 'cancelado' ? 'Pedido cancelado.' : 'Pedido atualizado.', true); };
  const cancelar = async (p) => { if (await pedir({ titulo: `Cancelar o pedido #${numPedido(p)}?`, texto: `Nº ${p.mesa} · o cliente é avisado.`, ok: 'Cancelar pedido', nao: 'Manter', perigo: true })) acao({ kind: 'pedido', id: p.id, estado: 'cancelado' }); };

  return (
    <div className="app kt">
      {confirmar}{aviso}
      <div className="top"><Logo /><b className="sp">{user.restaurante} · Cozinha</b>
        <span className={`live${ligado ? ' on' : ''}`}>{ligado ? 'Ao vivo' : 'A reconectar'}</span>
        {atrasados > 0 && <span role="status"><Badge tone="brand" dot>{atrasados} {atrasados === 1 ? 'atrasado' : 'atrasados'}</Badge></span>}
        <Button variant={auto ? 'primary' : 'outline'} size="sm" aria-pressed={auto} onClick={mudarAuto}>Impressão automática</Button>
        {user.role !== 'cozinha' && <Button variant="outline" size="sm"  href="/painel">Painel</Button>}
        <Button variant="outline" size="sm"  onClick={logout}>Sair</Button></div>
      {erro && <InfoCard tone="erro" style={{ margin: 12 }}>{erro}</InfoCard>}
      <main className="kb" id="conteudo">
        {COLS.map(([k, nome]) => {
          const lista = db.pedidos.filter((p) => estadoBase(p.estado) === k);
          return (
            <section key={k} className={`kc ${k}`} aria-label={nome}>
              <h2>{nome} <span>{lista.length}</span></h2>
              {lista.map((p) => {
                return (
                  <OrderCard key={p.id} grande numero={numPedido(p)} mesa={p.mesa} estado={p.estado} criadoEm={p.createdAt} hora={hora(p.createdAt)} atrasoMin={ATRASO}
                    corpo={<div className="k-ord__c"><Desenhos p={p} grande /><div className="ki"><Itens p={p} /></div></div>}
                    acoes={<><Button size="lg" variant={k === 'pronto' ? 'outline' : 'primary'} onClick={() => acao({ kind: 'pedido', id: p.id, de: p.estado })}>{k === 'pronto' ? 'Entregue' : NEXT[k]}</Button><Button variant="outline" onClick={() => talao(p, user.restaurante)}>Imprimir talão</Button>{db.podeCancelar !== false && <Button variant="ghost" onClick={() => cancelar(p)}>Cancelar pedido</Button>}</>} />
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
