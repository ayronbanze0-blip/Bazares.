'use client';
import { useEffect, useRef, useState } from 'react';
import Ico from './Ico';
import Builder from './Builder';
import Preview from './preview/Preview';
import { comVisual } from '@/lib/visual';
import Acompanhar from './Acompanhar';
import { Modal } from './ui';
import { fmt } from '@/lib/format';
import { api, fotoUrl, msgErro } from '@/lib/api';

// Estado guardado no telemóvel por restaurante: número escolhido, carrinho e chave anti-duplicado.
const ls = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const novaChave = () => (globalThis.crypto?.randomUUID?.() || `k${Date.now()}${Math.random().toString(36).slice(2)}`);

export default function Cardapio({ r, numeros, mesaInicial, produtos, demo, loja }) {
  const K = `doi.${r.id}.`;
  const [num, setNum] = useState(null);
  const [cart, setCart] = useState([]);
  const [obs, setObs] = useState('');
  const [cz, setCz] = useState(null);
  const [view, setView] = useState(null); // null | 'cart' | 'num'
  const [conf, setConf] = useState(null); // número ocupado à espera de confirmação
  const [ped, setPed] = useState([]); // pedidos em curso deste telemóvel, para acompanhar em tempo real
  const [st, setSt] = useState(null);
  const [busy, setBusy] = useState(false);
  const pronto = useRef(false);
  const chave = useRef(null);

  useEffect(() => {
    const n = ls.get(K + 'n', null) || mesaInicial || null;
    setNum(n); if (n) ls.set(K + 'n', n); else setView('num');
    setCart(ls.get(K + 'c', [])); setObs(ls.get(K + 'o', ''));
    setPed(ls.get(K + 'p', []));
    chave.current = ls.get(K + 'k', null) || novaChave(); ls.set(K + 'k', chave.current);
    pronto.current = true;
  }, [K, mesaInicial]);
  useEffect(() => { if (pronto.current) { ls.set(K + 'c', cart); ls.set(K + 'o', obs); } }, [K, cart, obs]);
  useEffect(() => { if (pronto.current) ls.set(K + 'p', ped); }, [K, ped]);

  const total = cart.reduce((s, i) => s + i.preco * i.qty, 0);
  const qtd = cart.reduce((s, i) => s + i.qty, 0);
  const cats = [...new Set(produtos.map((p) => p.cat))];
  const add = (i) => {
    setCart((c) => (!i.ings && c.some((x) => x.produtoId === i.produtoId && !x.ings)
      ? c.map((x) => (x.produtoId === i.produtoId && !x.ings ? { ...x, qty: Math.min(10, x.qty + 1) } : x))
      : [...c, { ...i, uid: novaChave() }]));
    setCz(null); setSt(null);
  };
  const mudar = (uid, d) => setCart((c) => c.map((i) => (i.uid === uid ? { ...i, qty: Math.min(10, i.qty + d) } : i)).filter((i) => i.qty > 0));

  function escolher(n, forcar = false) {
    if (!forcar && numeros.ocupados.includes(n) && num !== n) return setConf(n);
    setConf(null); setNum(n); ls.set(K + 'n', n); setView(cart.length ? 'cart' : null);
  }

  async function enviar() {
    if (busy || !cart.length) return;
    if (!num) return setView('num');
    setBusy(true); setSt(null);
    try {
      if (demo) { setSt({ ok: 'Pedido de demonstração enviado. Cria uma conta para receber pedidos reais.' }); setCart([]); setObs(''); setView(null); return; }
      const itens = cart.map(({ produtoId, qty, ings }) => ({ produtoId, qty, ings }));
      const res = await api('/pedidos', { method: 'POST', body: { restauranteId: r.id, mesa: num, itens, obs, chave: chave.current } });
      if (res.status === 0) return setSt({ erro: 'Sem ligação. Verifica a internet e toca de novo: o pedido não será duplicado.' });
      if (!res.ok) return setSt({ erro: msgErro(res, 'Não foi possível enviar o pedido. Tenta novamente.') });
      const nr = res.data.num ?? res.data.id;
      setSt({ ok: `Pedido #${nr} recebido. Número ${num}.` });
      setPed((x) => [...x, { id: res.data.id, num: res.data.num ?? null, chave: chave.current, mesa: num, estado: 'recebido' }].slice(-5));
      setCart([]); setObs(''); setView(null);
      chave.current = novaChave(); ls.set(K + 'k', chave.current); // próximo pedido = nova chave
    } catch { setSt({ erro: 'Sem ligação. Verifica a internet e toca de novo: o pedido não será duplicado.' }); }
    finally { setBusy(false); }
  }

  return (
    <div className="app menu">
      <header className="top"><span className="marca" aria-hidden="true">{r.restaurante.trim().charAt(0).toUpperCase()}</span>
        <div className="sp"><b>{r.restaurante}</b>{demo && <small>Demonstração</small>}</div>
        {num ? <button className="num-chip" onClick={() => setView('num')} aria-label={`Número ${num}, mudar`}>Nº {num} · mudar</button> : <button className="num-chip" onClick={() => setView('num')}>Escolher número</button>}</header>
      {cats.length > 1 && <nav className="chips" aria-label="Categorias">{cats.map((c, i) => <a key={c} href={`#c${i}`}>{c}</a>)}</nav>}
      <main className="wrap pv" id="conteudo" style={{ paddingBottom: 90 }}>
        {loja?.fechada && <p className="msg" role="status">{loja.fechada} Podes ver o menu, mas não enviar pedidos.</p>}
        {st?.ok && <p className="msg ok" role="status">{st.ok}</p>}
        {st?.erro && !view && <p className="msg" role="alert">{st.erro}</p>}
        {!demo && ped.length > 0 && <Acompanhar pedidos={ped} setPedidos={setPed} />}
        {cats.map((c, i) => <section key={c} id={`c${i}`} className="cat"><h3>{c}</h3>
          {produtos.filter((p) => p.cat === c).map((p) => (
            <div className="card ord prod" key={p.id}>
              {p.foto ? <img className="thumb" src={fotoUrl(p.id, p.foto)} alt="" width="72" height="72" loading="lazy" decoding="async" />
                : p.custom && p.ings ? <span className="mini g" aria-hidden="true"><Preview ings={p.ings} estilo={p.estilo} animado={false} /></span> : null}
              <div className="pi"><b>{p.nome}</b>{p.custom && <span className="tag-c"><Ico n="sparkle" s={12} />Monta</span>}<br /><small>{p.desc}</small></div>
              <div className="rt"><b>{fmt(p.preco)}</b>
                {p.custom ? <button className="btn btn-p btn-sm" onClick={() => setCz(p)} aria-label={`Montar ${p.nome}`}>Montar</button>
                  : <button className="btn btn-g btn-sm" onClick={() => add({ produtoId: p.id, nome: p.nome, preco: p.preco, qty: 1 })} aria-label={`Adicionar ${p.nome}`}>Adicionar</button>}</div>
            </div>))}</section>)}
      </main>

      <Modal aberto={!!cz} onClose={() => setCz(null)} className="builder" label="Montar produto">
        {cz && <Builder key={cz.id} produto={cz} restaurante={r.restaurante} onAdd={add} onClose={() => setCz(null)} />}
      </Modal>

      <Modal aberto={view === 'num'} onClose={() => { setConf(null); setView(null); }} bloquear={!num} className="sheet" label="Escolher número">
        <h3>Qual é o teu número?</h3>
        <p><small>O número da tua mesa ou da tua ficha. A cozinha usa-o para te entregar o pedido.</small></p>
        {conf ? <div className="cf"><p>O número {conf} já tem um pedido em curso. É a tua mesa?</p>
          <div className="row"><button className="btn btn-g" style={{ flex: 1 }} onClick={() => setConf(null)}>Não</button><button className="btn btn-p" style={{ flex: 1 }} onClick={() => escolher(conf, true)}>Sim, é a minha</button></div></div>
          : <div className="nums">{Array.from({ length: numeros.max }, (_, i) => i + 1).map((n) => <button key={n} className={`${n === num ? 'on ' : ''}${numeros.ocupados.includes(n) ? 'occ' : ''}`} onClick={() => escolher(n)} aria-label={`Número ${n}${numeros.ocupados.includes(n) ? ', com pedido em curso' : ''}`}>{n}</button>)}</div>}
        {num && <button className="btn btn-g" onClick={() => { setConf(null); setView(null); }}>Fechar</button>}
      </Modal>

      <Modal aberto={view === 'cart'} onClose={() => setView(null)} className="sheet" label="O teu pedido">
        <h3>O teu pedido · Nº {num}</h3>
        {cart.map((i) => { const p = i.ings && produtos.find((x) => x.id === i.produtoId); return <div className="cart-it" key={i.uid}>
          {p?.ings && <span className="mini" aria-hidden="true"><Preview ings={comVisual(p.ings).map((g) => ({ ...g, qty: i.ings[g.id] ?? g.qty }))} estilo={p.estilo} animado={false} /></span>}
          <div className="pi"><b>{i.nome}</b>{i.mods?.length > 0 && <small className="mods">{i.mods.join(' · ')}</small>}<small>{fmt(i.preco)}</small></div>
          <div className="step"><button onClick={() => mudar(i.uid, -1)} aria-label={`Menos ${i.nome}`}>−</button><output aria-live="polite">{i.qty}</output><button onClick={() => mudar(i.uid, 1)} disabled={i.qty >= 10} aria-label={`Mais ${i.nome}`}>+</button></div></div>; })}
        {!cart.length && <p>O carrinho está vazio.</p>}
        <textarea className="obs" placeholder="Observações (opcional)" maxLength={200} value={obs} onChange={(e) => setObs(e.target.value)} aria-label="Observações" />
        <div className="total"><small>Total</small><b>{fmt(total)}</b></div>
        {st?.erro && <p className="msg" role="alert">{st.erro}</p>}
        <button className="btn btn-p" onClick={enviar} disabled={busy || !cart.length || !!loja?.fechada}>{busy ? 'A enviar…' : 'Confirmar pedido'}</button>
        <button className="btn btn-g" onClick={() => setView(null)}>Continuar a escolher</button>
      </Modal>

      {cart.length > 0 && !view && !cz && <button className="bar" onClick={() => setView(num ? 'cart' : 'num')}><span>Ver pedido ({qtd})</span><span>{fmt(total)}</span></button>}
    </div>
  );
}
