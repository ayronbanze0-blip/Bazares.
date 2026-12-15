'use client';
import { useCallback, useEffect, useState } from 'react';
import { Logo } from './Ico';
import QR from './QR';
import ProdutoForm from './ProdutoForm';
import { Linha } from './Pedido';
import { api, logout } from '@/lib/api';
import { fmt } from '@/lib/demo';
import { usePedidos } from '@/lib/usePedidos';
import { ATRASO, EST, NEXT, minutos as min } from '@/lib/pedidos';

// Indicador de utilização: aviso discreto aos 80 %, limite aos 100 %.
function Uso({ nome, u }) {
  if (!u.max) return <div className="ord"><span>{nome}</span><small>{u.v} · ilimitado</small></div>;
  const cls = u.pct >= 100 ? ' full' : u.pct >= 80 ? ' warn' : '';
  return <div className="uso"><div className="ord"><span>{nome}</span><small>{u.v} / {u.max}</small></div>
    <div className={`meter${cls}`} role="progressbar" aria-label={nome} aria-valuenow={u.v} aria-valuemax={u.max}><i style={{ width: Math.min(100, u.pct) + '%' }} /></div>
    {u.pct >= 100 ? <small className="aviso full">Limite atingido.</small> : u.pct >= 80 ? <small className="aviso">Perto do limite ({u.pct}%).</small> : null}</div>;
}

const TABS = [['pedidos', 'Pedidos'], ['menu', 'Menu'], ['restaurante', 'Restaurante']];

export default function Painel({ user }) {
  const { db, erro, ligado, aviso, load, patch } = usePedidos(true);
  const [tab, setTab] = useState('pedidos');
  const [origin, setOrigin] = useState('');
  const [form, setForm] = useState(false);
  const [hist, setHist] = useState({ q: '', pedidos: [], total: 0, p: 0, aberto: false });

  useEffect(() => { setOrigin(location.origin); }, []);
  const carregarHist = useCallback(async (q, p) => {
    const r = await api(`/painel?historico=1&q=${encodeURIComponent(q)}&p=${p}`);
    if (r.ok) setHist((h) => ({ ...h, q, p, total: r.data.total, pedidos: p ? [...h.pedidos, ...r.data.pedidos] : r.data.pedidos }));
  }, []);
  useEffect(() => { if (hist.aberto && tab === 'pedidos') { const t = setTimeout(() => carregarHist(hist.q, 0), 300); return () => clearTimeout(t); } }, [hist.aberto, hist.q, tab, carregarHist]);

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
      <div className="top noprint"><Logo /><b className="sp">{user.restaurante}</b><span className={`live${ligado ? ' on' : ''}`} title={ligado ? 'Pedidos em tempo real' : 'A actualizar de 8 em 8 segundos'}>{ligado ? 'Ao vivo' : 'A reconectar'}</span><button className="btn btn-g btn-sm" onClick={logout}>Sair</button></div>
      <nav className="tabs noprint" aria-label="Painel">{TABS.map(([k, n]) => <button key={k} className={k === tab ? 'on' : ''} onClick={() => setTab(k)}>{n}{k === 'pedidos' && pend.length ? ` (${pend.length})` : ''}</button>)}</nav>
      <main className="wrap pv wide">
        {erro && <p className="msg" role="alert">{erro}</p>}
        {db.plano.expirado && <p className="msg" role="alert">A subscrição expirou: a loja não aceita novos pedidos. Renova para reativar.</p>}
        {aviso && <p className="msg ok" role="status">{aviso}</p>}

        {tab === 'pedidos' && <>
          <div className="kpis">{[['Pedidos hoje', h.length], ['Vendas do dia', fmt(vendas)], ['Pendentes', pend.length], ['Ticket médio', fmt(h.length ? Math.round(vendas / h.length) : 0)]].map(([k, v]) => <div className="kpi" key={k}><small>{k}</small><b>{v}</b></div>)}</div>
          <div className="ord"><h2>Em curso</h2><a className="btn btn-g btn-sm" href="/cozinha">Abrir cozinha</a></div>
          <div className="ords">{pend.map((p) => (
            <Linha p={p} key={p.id}>
              {min(p) >= ATRASO && <span className="badge late">Atrasado · {min(p)} min</span>}
              <span className="badge">{EST[p.estado]}</span>
              <button className="btn btn-p btn-sm" onClick={() => patch({ kind: 'pedido', id: p.id })}>{NEXT[p.estado]}</button>
            </Linha>))}</div>
          {!pend.length && <p className="empty">Sem pedidos em curso. Os novos aparecem aqui automaticamente.</p>}

          {db.plano.estatisticas !== 'nao' && <details className="card"><summary><b>Estatísticas de hoje</b></summary>
            <h3>Vendas por hora (MT)</h3>
            <svg className="chart" viewBox="0 0 300 120" preserveAspectRatio="none" role="img" aria-label="Vendas de hoje por hora">
              {horas.map((v, i) => { const hh = (v / mx) * 100; return <rect key={i} x={i * 20 + 3} y={110 - hh} width="14" height={Math.max(hh, 1)} rx="3" fill={v === mx && v > 0 ? '#e5372b' : '#ffd3ce'}><title>{`${i + 8}h: ${fmt(v)}`}</title></rect>; })}
            </svg><div className="hrs"><small>8h</small><small>12h</small><small>16h</small><small>20h</small><small>22h</small></div>
            <h3>Mais vendidos hoje</h3>{top.length ? top.map(([n, q]) => <div className="ord" key={n}><span>{n}</span><b>{q}×</b></div>) : <p>Sem vendas hoje.</p>}
          </details>}

          <details className="card" open={hist.aberto} onToggle={(e) => e.currentTarget.open !== hist.aberto && setHist((x) => ({ ...x, aberto: e.currentTarget.open }))}><summary><b>Histórico de pedidos</b>{db.plano.historicoDias ? <small> · últimos {db.plano.historicoDias} dias</small> : null}</summary>
            <input placeholder="Pesquisar por nº do pedido ou número do cliente" inputMode="numeric" value={hist.q} onChange={(e) => setHist((x) => ({ ...x, q: e.target.value }))} aria-label="Pesquisar pedidos" style={{ margin: '12px 0' }} />
            {hist.pedidos.map((p) => <Linha p={p} key={p.id}><span className="badge livre">Entregue</span></Linha>)}
            {!hist.pedidos.length && <p className="empty">Sem resultados.</p>}
            {hist.pedidos.length < hist.total && <button className="btn btn-g btn-sm" onClick={() => carregarHist(hist.q, hist.p + 1)}>Carregar mais</button>}
          </details>
        </>}

        {tab === 'menu' && <>
          <div className="ord"><h2>Menu</h2>{db.plano.uso.produtos.pct >= 100 && <small>Limite de produtos ativos do plano atingido.</small>}{!form && <button className="btn btn-p btn-sm" disabled={db.plano.uso.produtos.pct >= 100} onClick={() => setForm(true)}>Novo produto</button>}</div>
          {form && <ProdutoForm maxIngs={db.plano.ingredientes} cats={[...new Set(db.produtos.map((p) => p.cat))]} onSave={guardar} onClose={() => setForm(false)} />}
          <div className="ords">{db.produtos.map((p) => (
            <div className="card ord" key={p.id}>
              <div><b>{p.nome}</b><br /><small>{p.cat}</small></div>
              <div className="rt">
                <input type="number" min="0" step="5" defaultValue={p.preco} disabled={p.custom} aria-label={`Preço de ${p.nome}`} onBlur={(e) => Number(e.target.value) !== p.preco && patch({ kind: 'produto', id: p.id, preco: Number(e.target.value) })} />
                <button className={`sw${p.ativo ? ' on' : ''}`} role="switch" aria-checked={p.ativo} aria-label={`${p.ativo ? 'Desactivar' : 'Activar'} ${p.nome}`} onClick={() => patch({ kind: 'produto', id: p.id, ativo: !p.ativo })} />
                <button className="btn btn-g btn-sm" aria-label={`Apagar ${p.nome}`} onClick={() => confirm(`Apagar ${p.nome}?`) && patch({ kind: 'apagar', id: p.id })}>Apagar</button>
              </div>
            </div>))}</div>
        </>}

        {tab === 'restaurante' && <div className="rest">
          <h2>Restaurante</h2>
          <div className="card noprint"><h3>{db.plano.nome}{db.plano.expira && <small> · {db.plano.expirado ? 'expirou' : 'válido até'} {new Date(db.plano.expira).toLocaleDateString('pt-PT')}</small>}</h3>
            <p>Utilização do plano</p>
            <Uso nome="Pedidos hoje" u={db.plano.uso.pedidos} /><Uso nome="Produtos ativos" u={db.plano.uso.produtos} /><Uso nome="Categorias" u={db.plano.uso.categorias} /></div>
          <div className="card noprint"><h3>Horário de pedidos</h3>
            {db.config.horarioFixo ? <p>Das {db.config.horario[0]}h às {db.config.horario[1]}h (fixo neste plano). Fora deste horário o menu fica visível, mas não aceita pedidos.</p> : <>
              <p>Máximo de {db.config.horasMax} horas por dia. Fuso de Maputo.</p>
              <div className="g2"><label className="fld">Abre (h)<input type="number" min="0" max="23" defaultValue={db.config.horario[0]} id="hA" /></label><label className="fld">Fecha (h)<input type="number" min="1" max="24" defaultValue={db.config.horario[1]} id="hF" /></label></div>
              <button className="btn btn-g btn-sm" style={{ marginTop: 10 }} onClick={async () => { const r = await api('/painel', { method: 'PATCH', body: { kind: 'loja', horaAbre: Number(document.getElementById('hA').value), horaFecha: Number(document.getElementById('hF').value) } }); alert(r.ok ? 'Horário guardado.' : r.data?.erro || 'Não foi possível guardar.'); load(); }}>Guardar horário</button></>}
            {db.plano.pausa && <div className="ord" style={{ marginTop: 12 }}><span>Pausar pedidos</span><button className={`sw${db.config.pausado ? ' on' : ''}`} role="switch" aria-checked={db.config.pausado} aria-label="Pausar pedidos" onClick={() => patch({ kind: 'loja', pausado: !db.config.pausado })} /></div>}</div>
          <div className="card"><h3>QR Code único</h3><p>Um só QR para todo o restaurante. O cliente escolhe o seu número ao abrir o cardápio.</p>
            {origin && <QR value={link} size={200} />}<input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Ligação do cardápio" />
            <button className="btn btn-g btn-sm noprint" style={{ marginTop: 10 }} onClick={() => window.print()}>Imprimir</button></div>
          <div className="card noprint"><h3>Números dos clientes</h3><p>Quantos números (mesas ou fichas) o cliente pode escolher, de 1 a 100.</p>
            <input type="number" min="1" max="100" defaultValue={db.config.maxNumeros} aria-label="Quantidade de números" onBlur={(e) => Number(e.target.value) !== db.config.maxNumeros && patch({ kind: 'config', maxNumeros: Number(e.target.value) })} /></div>
        </div>}
      </main>
    </div>
  );
}
