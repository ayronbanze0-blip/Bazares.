'use client';
import { analisar } from '@/lib/inteligencia';
import Grafico from './Grafico';
import { useCallback, useEffect, useState } from 'react';
import { api, apiBlob, msgErro } from '@/lib/api';
import { fmt, diaCurto } from '@/lib/format';
import { BentoGrid, Button, Card, InfoCard, MetricCard, Segmented } from './kit';

// Gráfico de barras em HTML/CSS (nítido em qualquer ecrã): dados = [{ v, t }] (t = texto ao tocar/passar o rato).
// Sem dados, mostra um estado vazio em vez de uma área em branco.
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

  if (bloqueado) return <Card ><h3>Estatísticas</h3><p>O {plano.nome} não inclui estatísticas. Estão disponíveis nos planos pagos (Perfil › Plano › Mudar de plano).</p></Card>;
  const ia = d?.porHora ? analisar(d) : null;
  return <>
    <div className="ord"><h2>Estatísticas</h2>
      <Segmented label="Período" value={dias} onChange={setDias} items={opcoes.map((x) => ({ id: x, label: `${x} dias` }))} /></div>
    {erro && <InfoCard tone="erro">{erro}</InfoCard>}
    {!d && !erro && <div className="sk-wrap"><i className="sk" style={{ height: 80 }} /><i className="sk" style={{ height: 140 }} /></div>}
    {d && <>
      <BentoGrid className="k-bento--3">{[['Pedidos', d.resumo.pedidos, 'receipt'], ['Vendas', fmt(d.resumo.receita), 'chart'], ['Ticket médio', fmt(d.resumo.ticketMedio), 'trend']].map(([k, v, i]) => <MetricCard key={k} label={k} valor={v} icon={i} />)}</BentoGrid>
      {ia && <Card><h3>doI Intelligence</h3>
        {ia.ontem && <p><b>Ontem:</b> {ia.ontem.pedidos} pedidos · {fmt(ia.ontem.receita)}</p>}
        {ia.variacao !== null ? <p><b>Últimos 7 dias:</b> {ia.variacao > 0 ? '+' : ''}{ia.variacao}% em vendas face aos 7 anteriores</p> : <p>A comparação semanal precisa do período de 30 dias e de vendas anteriores.</p>}
        {ia.previsao !== null && <p><b>Previsão para amanhã:</b> cerca de {ia.previsao} pedidos (média do mesmo dia da semana)</p>}
        {ia.conselhos.map((c) => <p key={c}>{c}</p>)}
      </Card>}
      <Card ><h3>Vendas por dia (MT)</h3>
        <Grafico titulo="Vendas por dia" vazio="Ainda sem vendas neste período." dados={d.porDia.map((x) => ({ v: x.receita, t: `${diaCurto(x.dia)}: ${fmt(x.receita)} · ${x.pedidos} pedidos` }))} />
        <div className="gx"><small>{diaCurto(d.porDia[0].dia)}</small><small>{diaCurto(d.porDia[d.porDia.length - 1].dia)}</small></div></Card>
      {d.porHora ? <>
        <Card ><h3>Horas de maior movimento</h3>
          <Grafico titulo="Pedidos por hora" vazio="As horas de maior movimento aparecem com os primeiros pedidos." dados={d.porHora.map((x) => ({ v: x.pedidos, t: `${x.hora}h: ${x.pedidos} pedidos` }))} />
          <div className="gx"><small>0h</small><small>6h</small><small>12h</small><small>18h</small><small>23h</small></div></Card>
        <Card ><h3>Mais vendidos</h3>{d.topProdutos.length ? <div className="top-l">{d.topProdutos.map((p) => <div className="ord" key={p.nome}><span>{p.nome}</span><span><b>{p.qty}×</b> <small>{fmt(p.receita)}</small></span></div>)}</div> : <p>Sem vendas neste período.</p>}</Card>
      </> : <p className="empty">Horas de maior movimento e produtos mais vendidos estão no plano Pro.</p>}
      {plano.relatorios && <Button variant="outline" size="sm"  onClick={exportar}>Exportar vendas (CSV)</Button>}
    </>}
  </>;
}
