'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, apiBlob, msgErro } from '@/lib/api';
import { fmt, diaCurto } from '@/lib/format';

// Gráfico de barras em HTML/CSS (nítido em qualquer ecrã): dados = [{ v, t }] (t = texto ao tocar/passar o rato).
// Sem dados, mostra um estado vazio em vez de uma área em branco.
function Barras({ dados, titulo, vazio }) {
  const mx = Math.max(0, ...dados.map((d) => d.v));
  return (
    <div className="gr" role="img" aria-label={titulo}>
      {dados.map((d, i) => <i key={i} title={d.t} className={d.v === 0 ? 'zero' : d.v === mx ? 'pico' : ''} style={d.v ? { height: `${Math.max(4, (d.v / mx) * 100)}%` } : undefined} />)}
      {mx === 0 && <div className="vazio">{vazio}</div>}
    </div>
  );
}

export default function Estatisticas({ plano, avisar }) {
  const [dias, setDias] = useState(7);
  const [d, setD] = useState(null);
  const [erro, setErro] = useState('');
  const bloqueado = plano.estatisticas === 'nao';
  const opcoes = [7, 30, 90].filter((x) => !plano.historicoDias || x <= plano.historicoDias);

  const carregar = useCallback(async () => {
    setErro('');
    const r = await api(`/painel/estatisticas?dias=${dias}`);
    if (r.ok) setD(r.data); else setErro(msgErro(r));
  }, [dias]);
  useEffect(() => { if (!bloqueado) carregar(); }, [bloqueado, carregar]);

  async function exportar() {
    const r = await apiBlob(`/painel/estatisticas?dias=${dias}&formato=csv`);
    if (!r.ok) return avisar(msgErro(r));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(r.blob); a.download = `doi-vendas-${dias}-dias.csv`; a.click(); URL.revokeObjectURL(a.href);
  }

  if (bloqueado) return <div className="card"><h3>Estatísticas</h3><p>O {plano.nome} não inclui estatísticas. Estão disponíveis nos planos pagos (Perfil › Plano › Mudar de plano).</p></div>;
  return <>
    <div className="ord"><h2>Estatísticas</h2>
      <div className="seg" role="group" aria-label="Período">{opcoes.map((x) => <button key={x} className={x === dias ? 'on' : ''} aria-pressed={x === dias} onClick={() => setDias(x)}>{x} dias</button>)}</div></div>
    {erro && <p className="msg" role="alert">{erro}</p>}
    {!d && !erro && <div className="sk-wrap"><i className="sk" style={{ height: 80 }} /><i className="sk" style={{ height: 140 }} /></div>}
    {d && <>
      <div className="kpis three">{[['Pedidos', d.resumo.pedidos], ['Vendas', fmt(d.resumo.receita)], ['Ticket médio', fmt(d.resumo.ticketMedio)]].map(([k, v]) => <div className="kpi" key={k}><small>{k}</small><b>{v}</b></div>)}</div>
      <div className="card"><h3>Vendas por dia (MT)</h3>
        <Barras titulo="Vendas por dia" vazio="Ainda sem vendas neste período." dados={d.porDia.map((x) => ({ v: x.receita, t: `${diaCurto(x.dia)}: ${fmt(x.receita)} · ${x.pedidos} pedidos` }))} />
        <div className="gx"><small>{diaCurto(d.porDia[0].dia)}</small><small>{diaCurto(d.porDia[d.porDia.length - 1].dia)}</small></div></div>
      {d.porHora ? <>
        <div className="card"><h3>Horas de maior movimento</h3>
          <Barras titulo="Pedidos por hora" vazio="As horas de maior movimento aparecem com os primeiros pedidos." dados={d.porHora.map((x) => ({ v: x.pedidos, t: `${x.hora}h: ${x.pedidos} pedidos` }))} />
          <div className="gx"><small>0h</small><small>6h</small><small>12h</small><small>18h</small><small>23h</small></div></div>
        <div className="card"><h3>Mais vendidos</h3>{d.topProdutos.length ? <div className="top-l">{d.topProdutos.map((p) => <div className="ord" key={p.nome}><span>{p.nome}</span><span><b>{p.qty}×</b> <small>{fmt(p.receita)}</small></span></div>)}</div> : <p>Sem vendas neste período.</p>}</div>
      </> : <p className="empty">Horas de maior movimento e produtos mais vendidos estão no plano Pro.</p>}
      {plano.relatorios && <button className="btn btn-g btn-sm" onClick={exportar}>Exportar vendas (CSV)</button>}
    </>}
  </>;
}
