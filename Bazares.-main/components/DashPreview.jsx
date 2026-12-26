'use client';
import { useEffect, useRef, useState } from 'react';
import { BentoGrid, MetricCard } from './kit';

// Pré-visualização do painel (dados de demonstração). Os números sobem quando entra no ecrã.
const VENDAS = [8, 14, 22, 35, 28, 20, 24, 38, 52, 41], HORAS = ['10h', '11h', '12h', '13h', '14h', '15h', '16h', '17h', '18h', '19h'];
const POPULARES = [['Hambúrguer completo', 92], ['Pizza média', 68], ['Hambúrguer duplo', 54], ['Sumo natural', 41]];
const KPIS = [['Pedidos', 87, ''], ['Vendas do dia', 18450, ' MT'], ['Pendentes', 6, ''], ['Ticket médio', 212, ' MT']];
const PENDENTES = [['Nº 4', '2× Hambúrguer completo', 'Em preparação'], ['Nº 9', '1× Pizza média, 2× Sumo', 'Recebido'], ['Nº 12', '3× Hambúrguer duplo', 'Recebido']];

function Conta({ fim, ativo }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!ativo) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setV(fim);
    const t0 = performance.now(); let id;
    const f = (t) => { const k = Math.min(1, (t - t0) / 900); setV(Math.round(fim * (1 - Math.pow(1 - k, 3)))); if (k < 1) id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f); return () => cancelAnimationFrame(id);
  }, [ativo, fim]);
  return v.toLocaleString('pt-PT');
}

export default function DashPreview() {
  const ref = useRef(null), [ativo, setAtivo] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setAtivo(true); o.disconnect(); } }, { threshold: 0.3 });
    ref.current && o.observe(ref.current); return () => o.disconnect();
  }, []);
  const W = 400, H = 190, p = 24, max = Math.max(...VENDAS) * 1.15, bw = (W - p * 2) / VENDAS.length;
  return (
    <div className="dash" ref={ref} aria-label="Pré-visualização do painel do restaurante">
      <div className="dh"><h3>Hoje · Burger Casa</h3><span className="badge">Dados de demonstração</span></div>
      <BentoGrid>{KPIS.map(([k, v, u], n) => <MetricCard key={k} label={k} tone={n === 1 ? 'dark' : 'default'} valor={<><Conta fim={v} ativo={ativo} />{u}</>} />)}</BentoGrid>
      <div className="dg">
        <div className="panel"><h3>Vendas por hora (ilustrativo)</h3>
          <svg className="chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Gráfico ilustrativo de vendas por hora">
            {VENDAS.map((v, i) => { const h = (v / max) * (H - p - 18), x = p + i * bw + bw * 0.18; return <g key={i}><rect x={x} y={H - 18 - h} width={bw * 0.64} height={h} rx="6" fill={i === 8 ? '#d92d20' : '#ffd3ce'} /><text x={x + bw * 0.32} y={H - 3} fontSize="10" textAnchor="middle" fill="#8b93a1">{HORAS[i]}</text></g>; })}
          </svg></div>
        <div className="panel"><h3>Produtos populares</h3><div className="bars">{POPULARES.map(([n, v]) => <div className="br" key={n}><div><span>{n}</span><b>{v}</b></div><div className="tr"><i style={{ width: ativo ? v + '%' : 0 }} /></div></div>)}</div></div>
      </div>
      <div className="panel" style={{ marginTop: 16 }}><h3>Pedidos em curso</h3>
        {PENDENTES.map(([n, it, e]) => <div className="ord pd" key={n}><b>{n}</b><span>{it}</span><span className="badge">{e}</span></div>)}</div>
    </div>
  );
}
