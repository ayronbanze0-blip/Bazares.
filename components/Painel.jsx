'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Logo } from './Ico';
import QR from './QR';
import ProdutoForm from './ProdutoForm';
import { api, logout } from '@/lib/api';
import { fmt, MESA, nivel } from '@/lib/demo';

const NEXT = { novo: 'Iniciar preparação', preparacao: 'Marcar pronto', pronto: 'Entregar' };
const EST = { novo: 'Novo', preparacao: 'Em preparação', pronto: 'Pronto', entregue: 'Entregue' };
const TABS = [['resumo', 'Resumo'], ['pedidos', 'Pedidos'], ['produtos', 'Produtos'], ['mesas', 'Mesas'], ['clientes', 'Clientes']];

function alerta() { // sinal sonoro curto quando entra um pedido novo
  try { const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(); o.frequency.value = 880; o.connect(c.destination); o.start(); o.stop(c.currentTime + 0.25); } catch {}
}

export default function Painel({ user }) {
  const [db, setDb] = useState(null);
  const [tab, setTab] = useState('resumo');
  const [erro, setErro] = useState('');
  const [origin, setOrigin] = useState('');
  const [form, setForm] = useState(false);
  const vistos = useRef(null);

  const load = useCallback(async () => {
    try { const r = await api('/painel'); if (r.status === 401) return (location.href = '/login'); if (!r.ok) throw 0; const d = r.data; const n = d.pedidos.filter((p) => p.estado === 'novo').length;
      if (vistos.current !== null && n > vistos.current) alerta();
      vistos.current = n; setDb(d); setErro(''); }
    catch { setErro('Sem ligação ao servidor. A tentar de novo…'); }
  }, []);
  useEffect(() => { setOrigin(location.origin); load(); const t = setInterval(load, 8000); return () => clearInterval(t); }, [load]);

  const patch = async (body) => { await api('/painel', { method: 'PATCH', body }); load(); };
  if (!db) return <p className="wrap" style={{ padding: 40 }}>{erro || 'A carregar…'}</p>;

  const hoje = new Date().setHours(0, 0, 0, 0);
  const h = db.pedidos.filter((p) => new Date(p.createdAt) >= hoje);
  const vendas = h.reduce((s, p) => s + p.total, 0);
  const pend = db.pedidos.filter((p) => p.estado !== 'entregue');
  const link = `${origin}/cardapio?id=${user.id}`;
  const vh = Array(24).fill(0); h.forEach((p) => { vh[new Date(p.createdAt).getHours()] += p.total; });
  const horas = vh.slice(8, 23), mx = Math.max(1, ...horas);
  const top = Object.entries(h.flatMap((p) => p.itens).reduce((a, i) => ((a[i.nome] = (a[i.nome] || 0) + i.qty), a), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const guardar = async (b) => { const r = await api('/painel/produtos', { method: 'POST', body: b }); if (r.ok) { setForm(false); load(); return null; } return r.data?.erro || 'Não foi possível guardar.'; };

  return (
    <div className="app">
      <div className="top noprint"><Logo /><b className="sp">{user.restaurante}</b><button className="btn btn-g btn-sm" onClick={logout}>Sair</button></div>
      <nav className="tabs noprint" aria-label="Painel">{TABS.map(([k, n]) => <button key={k} className={k === tab ? 'on' : ''} onClick={() => setTab(k)}>{n}{k === 'pedidos' && pend.length ? ` (${pend.length})` : ''}</button>)}</nav>
      <main className="wrap pv">
        {erro && <p className="msg" role="alert">{erro}</p>}
        {tab === 'resumo' && <>
          <h2>Resumo de hoje</h2>
          <div className="kpis">{[['Pedidos', h.length], ['Vendas do dia', fmt(vendas)], ['Pendentes', pend.length], ['Ticket médio', fmt(h.length ? Math.round(vendas / h.length) : 0)]].map(([k, v]) => <div className="kpi" key={k}><small>{k}</small><b>{v}</b></div>)}</div>
          <div className="card"><h3>Vendas por hora (MT)</h3>
            <svg className="chart" viewBox="0 0 300 120" preserveAspectRatio="none" role="img" aria-label="Vendas de hoje por hora">
              {horas.map((v, i) => { const hh = (v / mx) * 100; return <rect key={i} x={i * 20 + 3} y={110 - hh} width="14" height={Math.max(hh, 1)} rx="3" fill={v === mx && v > 0 ? '#e5372b' : '#ffd3ce'}><title>{`${i + 8}h: ${fmt(v)}`}</title></rect>; })}
            </svg><div className="hrs"><small>8h</small><small>12h</small><small>16h</small><small>20h</small><small>22h</small></div></div>
          <div className="card"><h3>Mais vendidos hoje</h3>{top.length ? top.map(([n, q]) => <div className="ord" key={n}><span>{n}</span><b>{q}×</b></div>) : <p>Sem vendas hoje.</p>}</div>
          <div className="card"><h3>QR Code do estabelecimento</h3><p>Os clientes abrem o cardápio ao ler este código.</p>
            {origin && <QR value={link} />}<input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Ligação do cardápio" /></div>
        </>}
        {tab === 'pedidos' && <>
          <h2>Pedidos</h2>
          {pend.slice().reverse().map((p) => (
            <div className="card ord" key={p.id}>
              <div><b>#{p.id} · {p.mesa === 'Balcão' ? 'Balcão' : `Mesa ${p.mesa}`}</b><br /><small>{p.itens.map((i) => `${i.qty}× ${i.nome}`).join(', ')}</small></div>
              <div className="rt"><b>{fmt(p.total)}</b><span className="badge">{EST[p.estado]}</span><button className="btn btn-p btn-sm" onClick={() => patch({ kind: 'pedido', id: p.id })}>{NEXT[p.estado]}</button></div>
            </div>))}
          {!pend.length && <p className="empty">Sem pedidos pendentes. Os novos aparecem aqui automaticamente.</p>}
        </>}
        {tab === 'produtos' && <>
          <div className="ord"><h2>Produtos</h2>{!form && <button className="btn btn-p btn-sm" onClick={() => setForm(true)}>Novo produto</button>}</div>
          {form && <ProdutoForm cats={[...new Set(db.produtos.map((p) => p.cat))]} onSave={guardar} onClose={() => setForm(false)} />}
          {db.produtos.map((p) => (
            <div className="card ord" key={p.id}>
              <div><b>{p.nome}</b><br /><small>{p.cat}</small></div>
              <div className="rt">
                <input type="number" min="0" step="5" defaultValue={p.preco} disabled={p.custom} aria-label={`Preço de ${p.nome}`} onBlur={(e) => Number(e.target.value) !== p.preco && patch({ kind: 'produto', id: p.id, preco: Number(e.target.value) })} />
                <button className={`sw${p.ativo ? ' on' : ''}`} role="switch" aria-checked={p.ativo} aria-label={`${p.ativo ? 'Desactivar' : 'Activar'} ${p.nome}`} onClick={() => patch({ kind: 'produto', id: p.id, ativo: !p.ativo })} />
                <button className="btn btn-g btn-sm" aria-label={`Apagar ${p.nome}`} onClick={() => confirm(`Apagar ${p.nome}?`) && patch({ kind: 'apagar', id: p.id })}>Apagar</button>
              </div>
            </div>))}
        </>}
        {tab === 'mesas' && <>
          <div className="ord noprint"><h2>Mesas</h2><button className="btn btn-p btn-sm" onClick={() => window.print()}>Imprimir QR Codes</button></div>
          <p className="noprint">Cada mesa tem o seu QR Code. Toca em Estado para alterar.</p>
          <div className="mg">{db.mesas.map((m) => (
            <div className="card" key={m.id}><div className="ord"><b>Mesa {m.n}</b><span className={`badge ${m.estado}`}>{MESA[m.estado]}</span></div>
              {origin && <QR value={`${link}&mesa=${m.n}`} size={140} />}
              <button className="btn btn-g btn-sm noprint" style={{ width: '100%', marginTop: 10 }} onClick={() => { const k = Object.keys(MESA); patch({ kind: 'mesa', n: m.n, estado: k[(k.indexOf(m.estado) + 1) % k.length] }); }}>Estado</button></div>))}</div>
        </>}
        {tab === 'clientes' && <>
          <h2>Clientes e fidelização</h2>
          {db.clientes.map((c) => <div className="card ord" key={c.id}><div><b>{c.nome}</b><br /><small>{c.tel} · {c.visitas} visitas</small></div><div className="rt"><b>{c.pontos} pts</b><span className="badge">{nivel(c.pontos)}</span></div></div>)}
          {!db.clientes.length && <p className="empty">Ainda sem clientes. Aparecem quando pedem com o telemóvel.</p>}
          <p><small>1 ponto por cada 10 MT. Prata a partir de 200 pontos, Ouro a partir de 500.</small></p>
        </>}
      </main>
    </div>
  );
}
