'use client';
import { useState } from 'react';
import { Logo } from './Ico';
import Customizer from './Customizer';
import { fmt } from '@/lib/demo';
import { api } from '@/lib/api';

export default function Cardapio({ r, mesa, produtos, demo }) {
  const [cart, setCart] = useState([]);
  const [cz, setCz] = useState(null);
  const [st, setSt] = useState(null);
  const [cli, setCli] = useState({ nome: '', tel: '' });
  const [busy, setBusy] = useState(false);

  const add = (i) => { setCart((c) => [...c, i]); setCz(null); setSt(null); };
  const total = cart.reduce((s, i) => s + i.preco * i.qty, 0);
  const cats = [...new Set(produtos.map((p) => p.cat))];

  async function enviar() {
    setBusy(true);
    try {
      if (demo) { setSt({ ok: 'Pedido de demonstração enviado. Cria uma conta para receber pedidos reais.' }); setCart([]); return; }
      const res = await api('/pedidos', { method: 'POST', body: { restauranteId: r.id, mesa, itens: cart, cliente: cli } });
      if (res.status === 0) return setSt({ erro: 'Sem ligação. Verifica a internet e tenta novamente.' });
      if (!res.ok) return setSt({ erro: res.data?.erro || 'Não foi possível enviar o pedido. Tenta novamente.' });
      setSt({ ok: `Pedido #${res.data.id} enviado para a cozinha.` }); setCart([]);
    } catch { setSt({ erro: 'Sem ligação. Verifica a internet e tenta novamente.' }); }
    finally { setBusy(false); }
  }

  return (
    <div className="app menu">
      <header className="top"><Logo /><div><b>{r.restaurante}</b><br /><small>{mesa === 'Balcão' ? 'Balcão' : `Mesa ${mesa}`}{demo ? ' · demonstração' : ''}</small></div></header>
      <main className="wrap pv">
        {st?.ok && <p className="msg ok" role="status">{st.ok}</p>}
        {st?.erro && <p className="msg" role="alert">{st.erro}</p>}
        {cats.map((c) => <section key={c}><h3>{c}</h3>
          {produtos.filter((p) => p.cat === c).map((p) => (
            <div className="card ord" key={p.id}>
              <div><b>{p.nome}</b><br /><small>{p.desc}</small></div>
              <div className="rt"><b>{fmt(p.preco)}</b>
                {p.custom ? <button className="btn btn-g btn-sm" onClick={() => setCz(p)}>Personalizar</button>
                  : <button className="btn btn-p btn-sm" onClick={() => add({ produtoId: p.id, nome: p.nome, preco: p.preco, qty: 1 })}>Adicionar</button>}</div>
            </div>))}</section>)}
        {cart.length > 0 && <div className="card" style={{ display: 'grid', gap: 10 }}><h3>Fidelização (opcional)</h3><p>Junta pontos: 1 ponto por cada 10 MT.</p>
          <input placeholder="O teu nome" value={cli.nome} onChange={(e) => setCli({ ...cli, nome: e.target.value })} aria-label="O teu nome" />
          <input placeholder="Telemóvel" type="tel" inputMode="tel" value={cli.tel} onChange={(e) => setCli({ ...cli, tel: e.target.value })} aria-label="Telemóvel" /></div>}
      </main>
      {cz && <dialog open className="sheet"><h3>{cz.nome}</h3><Customizer produto={cz} onAdd={add} /><button className="btn btn-g" onClick={() => setCz(null)}>Cancelar</button></dialog>}
      {cart.length > 0 && <button className="bar" onClick={enviar} disabled={busy}><span>{busy ? 'A enviar…' : `Enviar pedido (${cart.length})`}</span><span>{fmt(total)}</span></button>}
    </div>
  );
}
