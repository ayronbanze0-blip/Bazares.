'use client';
import { useEffect, useRef, useState } from 'react';
import { Logo } from './Ico';
import Customizer from './Customizer';
import Acompanhar from './Acompanhar';
import { fmt } from '@/lib/demo';
import { api } from '@/lib/api';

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
  const add = (i) => { setCart((c) => [...c, { ...i, uid: novaChave() }]); setCz(null); setSt(null); };
  const mudar = (uid, d) => setCart((c) => c.map((i) => (i.uid === uid ? { ...i, qty: Math.min(10, i.qty + d) } : i)).filter((i) => i.qty > 0));

  function escolher(n) {
    if (numeros.ocupados.includes(n) && num !== n && !confirm(`O número ${n} já tem um pedido em curso. É a tua mesa?`)) return;
    setNum(n); ls.set(K + 'n', n); setView(cart.length ? 'cart' : null);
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
      if (!res.ok) return setSt({ erro: res.data?.erro || 'Não foi possível enviar o pedido. Tenta novamente.' });
      setSt({ ok: `Pedido #${res.data.id} recebido. Número ${num}.` });
      setPed((x) => [...x, { id: res.data.id, chave: chave.current, mesa: num, estado: 'recebido' }].slice(-5));
      setCart([]); setObs(''); setView(null);
      chave.current = novaChave(); ls.set(K + 'k', chave.current); // próximo pedido = nova chave
    } catch { setSt({ erro: 'Sem ligação. Verifica a internet e toca de novo: o pedido não será duplicado.' }); }
    finally { setBusy(false); }
  }

  return (
    <div className="app menu">
      <header className="top"><Logo /><div><b>{r.restaurante}</b><br />{num ? <button className="lnk" onClick={() => setView('num')}>Nº {num} · mudar{demo ? ' · demonstração' : ''}</button> : <small>Escolhe o teu número</small>}</div></header>
      <main className="wrap pv" style={{ paddingBottom: 90 }}>
        {loja?.fechada && <p className="msg" role="status">{loja.fechada} Podes ver o menu, mas não enviar pedidos.</p>}
        {st?.ok && <p className="msg ok" role="status">{st.ok}</p>}
        {st?.erro && <p className="msg" role="alert">{st.erro}</p>}
        {!demo && ped.length > 0 && <Acompanhar pedidos={ped} setPedidos={setPed} />}
        {cats.map((c) => <section key={c}><h3>{c}</h3>
          {produtos.filter((p) => p.cat === c).map((p) => (
            <div className="card ord" key={p.id}>
              <div><b>{p.nome}</b><br /><small>{p.desc}</small></div>
              <div className="rt"><b>{fmt(p.preco)}</b>
                {p.custom ? <button className="btn btn-g btn-sm" onClick={() => setCz(p)}>Personalizar</button>
                  : <button className="btn btn-p btn-sm" onClick={() => add({ produtoId: p.id, nome: p.nome, preco: p.preco, qty: 1 })}>Adicionar</button>}</div>
            </div>))}</section>)}
      </main>

      {cz && <dialog open className="sheet"><h3>{cz.nome}</h3><Customizer produto={cz} onAdd={add} /><button className="btn btn-g" onClick={() => setCz(null)}>Cancelar</button></dialog>}

      {view === 'num' && <dialog open className="sheet"><h3>Qual é o teu número?</h3>
        <p><small>O número da tua mesa ou da tua ficha. A cozinha usa-o para te entregar o pedido.</small></p>
        <div className="nums">{Array.from({ length: numeros.max }, (_, i) => i + 1).map((n) => <button key={n} className={`${n === num ? 'on ' : ''}${numeros.ocupados.includes(n) ? 'occ' : ''}`} onClick={() => escolher(n)}>{n}</button>)}</div>
        {num && <button className="btn btn-g" onClick={() => setView(null)}>Fechar</button>}</dialog>}

      {view === 'cart' && <dialog open className="sheet"><h3>O teu pedido · Nº {num}</h3>
        {cart.map((i) => <div className="ord" key={i.uid}><div><b>{i.nome}</b><br /><small>{fmt(i.preco)}</small></div>
          <div className="step"><button onClick={() => mudar(i.uid, -1)} aria-label={`Menos ${i.nome}`}>−</button><output aria-live="polite">{i.qty}</output><button onClick={() => mudar(i.uid, 1)} disabled={i.qty >= 10} aria-label={`Mais ${i.nome}`}>+</button></div></div>)}
        {!cart.length && <p>O carrinho está vazio.</p>}
        <textarea className="obs" placeholder="Observações (opcional)" maxLength={200} value={obs} onChange={(e) => setObs(e.target.value)} aria-label="Observações" />
        <div className="total"><small>Total</small><b>{fmt(total)}</b></div>
        {st?.erro && <p className="msg" role="alert">{st.erro}</p>}
        <button className="btn btn-p" onClick={enviar} disabled={busy || !cart.length || !!loja?.fechada}>{busy ? 'A enviar…' : 'Confirmar pedido'}</button>
        <button className="btn btn-g" onClick={() => setView(null)}>Continuar a escolher</button></dialog>}

      {cart.length > 0 && !view && !cz && <button className="bar" onClick={() => setView(num ? 'cart' : 'num')}><span>Ver pedido ({qtd})</span><span>{fmt(total)}</span></button>}
    </div>
  );
}
