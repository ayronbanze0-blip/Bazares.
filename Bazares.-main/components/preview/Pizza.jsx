'use client';
import { useMemo } from 'react';
import { rng, semente, useAssentar, useSaida, useUid } from './util';

// Pizza vista de cima, numa tábua. Cada recheio é um conjunto de peças em posições fixas (espiral dourada com ruído):
// ao subir a quantidade entram mais peças; ao descer saem as últimas.
const POR_UNIDADE = 6, C = 160, CY = 166, R_TOPO = 96;

function peca(v, k, r) {
  switch (v) {
    case 'frango': return <g><rect x="-13" y="-8" width="26" height="16" rx="7" fill="#efc489" stroke="#c98d4a" strokeWidth="1.4" /><path d="M-7-3l6 5M1-4l6 5" stroke="#c98d4a" strokeWidth="1.6" strokeLinecap="round" /></g>;
    case 'fiambre': return <g><circle r="14" fill="#c24444" stroke="#9c2f2f" strokeWidth="1.4" /><g fill="#e8908a">{[[-5, -4], [5, -2], [0, 6], [-6, 4]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.2" />)}</g></g>;
    case 'cogu': return <g><path d="M-14 2Q-14 -12 0 -12Q14 -12 14 2Z" fill="#e9dcc3" stroke="#bda57d" strokeWidth="1.3" /><path d="M-5 2H5V10Q5 13 0 13Q-5 13 -5 10Z" fill="#f2e8d4" stroke="#bda57d" strokeWidth="1.3" /></g>;
    case 'azeitona': return <g><circle r="7.5" fill="#2b2d27" /><circle r="3" fill="#d9a05b" /></g>;
    case 'pimento': return <path d="M-14 0Q0-14 14 0" stroke={k % 2 ? '#3f9b4a' : '#d9372a'} strokeWidth="5" fill="none" strokeLinecap="round" />;
    case 'cebola': return <path d="M-13 0Q0 -13 13 0" stroke="#b88bc4" strokeWidth="3.4" fill="none" strokeLinecap="round" />;
    case 'tomate': return <g><circle r="12.5" fill="#e04a35" stroke="#b72f1f" strokeWidth="1.3" /><circle r="6" fill="#f0816f" fillOpacity=".6" /></g>;
    case 'bacon': return <path d="M-15 -3Q-8 -9 -1 -3T15 -3V3Q8 9 1 3T-15 3Z" fill="#c3513b" stroke="#8a2f1f" strokeWidth="1" />;
    case 'ovo': return <g><ellipse rx="15" ry="12" fill="#fffaf0" stroke="#e6d9bd" /><circle r="6" fill="#f6a800" /></g>;
    case 'alface': case 'matapa': return <path d="M-13 4Q-13 -12 2 -10Q15 -6 11 6Q0 12 -13 4Z" fill="#58a85f" stroke="#2f7a3a" strokeWidth="1.2" />;
    case 'camarao': return <path d="M-12 4Q-14 -10 2 -11Q14 -10 10 3Q8 -4 0 -4Q-6 -4 -7 6Z" fill="#f08a5d" stroke="#c4583a" strokeWidth="1.2" />;
    default: return <circle r="9" fill="#b89a6a" />;
  }
}

export default function Pizza({ ings, animado = true }) {
  const u = useUid();
  const q = (v) => ings.filter((g) => g.v === v).reduce((s, g) => s + g.qty, 0);
  const massa = q('massa') > 0, molho = q('molho') > 0, queijo = q('mozz');
  const cober = ings.filter((g) => !['massa', 'molho', 'mozz'].includes(g.v));

  const chave = cober.map((g) => g.id + g.v + g.max).join('|'), qtds = cober.map((g) => g.qty).join(',');
  const posicoes = useMemo(() => cober.flatMap((g) => {
    const total = Math.max(1, g.max) * POR_UNIDADE, a = rng(semente(g.id + g.v)), off = a() * 6.28;
    return Array.from({ length: total }, (_, i) => {
      const r = R_TOPO * Math.sqrt((i + 0.5) / total) * (0.82 + a() * 0.2), t = off + i * 2.39996;
      return { k: `${g.id}:${i}`, gid: g.id, v: g.v, i, x: C + r * Math.cos(t), y: CY + r * Math.sin(t), rot: Math.round(a() * 360) };
    });
  }), [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  const vistas = useMemo(() => { const q = Object.fromEntries(cober.map((g) => [g.id, g.qty])); return posicoes.filter((p) => p.i < (q[p.gid] || 0) * POR_UNIDADE); }, [posicoes, qtds]); // eslint-disable-line react-hooks/exhaustive-deps
  const saindo = useSaida(vistas);
  const { primeira, salto } = useAssentar(vistas.length);

  const bolhas = useMemo(() => { const a = rng(5); return Array.from({ length: 14 }, () => { const r = 90 * Math.sqrt(a()), t = a() * 6.28; return [C + r * Math.cos(t), CY + r * Math.sin(t), 6 + a() * 9]; }); }, []);

  return (
    <svg viewBox="0 0 320 340" className={`pv-svg${animado ? '' : ' pv-still'}`} role="img" aria-label="Ilustração da pizza com os ingredientes escolhidos">
      <defs>
        <radialGradient id={`${u}w`} cx=".4" cy=".35" r=".9"><stop offset="0" stopColor="#9a6a3f" /><stop offset="1" stopColor="#5b3a20" /></radialGradient>
        <radialGradient id={`${u}d`} cx=".42" cy=".38" r=".8"><stop offset="0" stopColor="#f5d08e" /><stop offset=".8" stopColor="#e0a85c" /><stop offset="1" stopColor="#c68a3e" /></radialGradient>
        <radialGradient id={`${u}s`} cx=".45" cy=".4" r=".8"><stop offset="0" stopColor="#e2452e" /><stop offset="1" stopColor="#b52a18" /></radialGradient>
        <radialGradient id={`${u}c`} cx=".4" cy=".35" r=".85"><stop offset="0" stopColor="#fdeeb0" /><stop offset="1" stopColor="#f1cd68" /></radialGradient>
      </defs>
      <ellipse cx={C} cy={CY + 8} rx="150" ry="146" fill="#000" fillOpacity=".3" />
      <circle cx={C} cy={CY} r="146" fill={`url(#${u}w)`} /><circle cx={C} cy={CY} r="136" fill="none" stroke="#3f2713" strokeOpacity=".35" strokeWidth="2" />
      <g className={salto} style={{ transformOrigin: `${C}px ${CY}px` }}>
        {massa && <g className="pv-pop" key="massa"><circle cx={C} cy={CY} r="118" fill={`url(#${u}d)`} /><circle cx={C} cy={CY} r="104" fill="#f3cc86" fillOpacity=".55" stroke="#d39a4c" strokeOpacity=".5" strokeWidth="1.5" /></g>}
        {massa && molho && <circle key="molho" className="pv-pop" cx={C} cy={CY} r="102" fill={`url(#${u}s)`} />}
        {massa && molho && queijo > 0 && <g key="queijo" className="pv-pop" style={{ animationDelay: '60ms' }}>
          <circle cx={C} cy={CY} r={queijo > 1 ? 99 : 94} fill={`url(#${u}c)`} fillOpacity={queijo > 1 ? 1 : .92} />
          {bolhas.slice(0, queijo > 1 ? 14 : 8).map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * .75} fill="#f0c04e" fillOpacity=".55" />)}
        </g>}
        {massa && vistas.map((p) => <g key={p.k} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}><g className="pv-pop" style={primeira ? { animationDelay: `${(p.i % POR_UNIDADE) * 50 + 200}ms` } : { animationDelay: `${(p.i % POR_UNIDADE) * 45}ms` }}>{peca(p.v, p.i)}</g></g>)}
        {massa && saindo.map((p) => <g key={'s' + p.uid} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}><g className="pv-sai">{peca(p.v, p.i)}</g></g>)}
      </g>
    </svg>
  );
}
