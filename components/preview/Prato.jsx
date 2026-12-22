'use client';
import { useMemo } from 'react';
import { semente, useSaida, useUid } from './util';

// Prato visto de cima. Cada ingrediente tem o seu lugar fixo à volta do prato (não mexe quando outro entra ou sai)
// e quantidades maiores acrescentam mais porções, ligeiramente sobrepostas.
const C = 160, CY = 166;

function sprite(v, u, nome) {
  switch (v) {
    case 'frango': return <g><path d="M-26 6Q-30 -16 -6 -20Q18 -22 24 -4Q26 14 6 18Q-14 22 -26 6Z" fill={`url(#${u}f)`} stroke="#8e5a22" strokeWidth="1.4" /><path d="M24 -4l12 -8" stroke="#f3e6cf" strokeWidth="6" strokeLinecap="round" /><g stroke="#7a4a18" strokeOpacity=".55" strokeWidth="2.4" strokeLinecap="round"><path d="M-14 -8l12 10M-4 -12l12 10M6 -12l10 8" /></g><path d="M-16 -8Q-6 -16 6 -14" stroke="#fff" strokeOpacity=".4" strokeWidth="3" fill="none" strokeLinecap="round" /></g>;
    case 'arroz': return <g><path d="M-28 10Q-28 -22 0 -22Q28 -22 28 10Q0 20 -28 10Z" fill="#f8f3e6" stroke="#ddd3bb" strokeWidth="1.3" /><g fill="#fff" stroke="#e3d9c0" strokeWidth=".7">{[[-14, -2, 20], [-4, -10, -30], [8, -4, 40], [14, 4, -10], [-10, 6, 60], [2, 2, 5], [-18, 4, -40], [18, -6, 70], [-2, -16, 10]].map(([x, y, a], i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="2" transform={`rotate(${a} ${x} ${y})`} />)}</g></g>;
    case 'bat': return <g>{[[-18, 6, -24], [-8, 0, -10], [2, -2, 4], [12, 2, 18], [20, 6, 30], [-2, 8, -4]].map(([x, y, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><rect x="-3.6" y="-20" width="7.2" height="40" rx="2.4" fill="#f3c24e" stroke="#c9922a" strokeWidth="1" /><path d="M-1.2 -16V14" stroke="#fff4c4" strokeWidth="1.6" strokeLinecap="round" /></g>)}</g>;
    case 'salada': return <g><path d="M-24 6Q-28 -14 -8 -18Q4 -26 18 -14Q30 -4 22 10Q4 18 -24 6Z" fill="#6fba68" stroke="#3b8a45" strokeWidth="1.3" /><path d="M-14 4Q-4 -8 8 -6" stroke="#b9e6a8" strokeWidth="2.4" fill="none" strokeLinecap="round" /><circle cx="14" cy="-2" r="8" fill="#e04a35" stroke="#b72f1f" /><circle cx="-10" cy="-8" r="7" fill="#d6e6a0" stroke="#8fae4a" /><circle cx="-10" cy="-8" r="3.4" fill="#eaf3c4" /></g>;
    case 'matapa': return <g><path d="M-26 8Q-30 -18 -2 -20Q26 -22 28 4Q26 16 -2 18Q-22 18 -26 8Z" fill="#2f6a35" stroke="#1d4a24" strokeWidth="1.3" /><g fill="#4f9a50" fillOpacity=".8">{[[-12, -4], [0, -10], [10, -2], [-4, 6], [14, 8], [-16, 6]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="6" ry="3" transform={`rotate(${i * 40} ${x} ${y})`} />)}</g></g>;
    case 'peixe': return <g><path d="M-30 4Q-24 -16 4 -16Q28 -14 32 2Q24 16 -4 16Q-24 16 -30 4Z" fill="#f2b277" stroke="#c4824a" strokeWidth="1.3" /><g stroke="#fff" strokeOpacity=".55" strokeWidth="2.2" strokeLinecap="round"><path d="M-16 -6l8 14M-4 -8l8 16M8 -8l8 14" /></g></g>;
    case 'camarao': return <g><path d="M-24 8Q-30 -20 0 -22Q26 -22 24 2Q22 12 10 12Q18 -6 0 -10Q-14 -10 -12 8Q-14 14 -24 8Z" fill="#f48f62" stroke="#c4583a" strokeWidth="1.3" /><g stroke="#c4583a" strokeWidth="1.2" strokeOpacity=".7"><path d="M-18 -8l6 4M-10 -16l4 5M2 -18l2 6M14 -14l-2 6" /></g></g>;
    case 'carne': return <g><path d="M-28 4Q-30 -16 -4 -18Q24 -20 28 -2Q28 16 0 18Q-26 20 -28 4Z" fill="#7d4631" stroke="#4a2417" strokeWidth="1.4" /><g stroke="#2c140b" strokeOpacity=".65" strokeWidth="3" strokeLinecap="round"><path d="M-16 -6l12 10M-4 -10l12 10M8 -8l12 10" /></g></g>;
    case 'ovo': return <g><path d="M-26 4Q-30 -14 -6 -16Q22 -20 26 -2Q28 16 2 16Q-22 18 -26 4Z" fill="#fffaf0" stroke="#e2d5b8" strokeWidth="1.3" /><circle cx="0" cy="-1" r="9" fill="#f6a800" /><circle cx="-3" cy="-4" r="2.6" fill="#fff" fillOpacity=".7" /></g>;
    case 'queijo': return <path d="M-26 12L26 12L20 -12Z" fill="#f6c142" stroke="#d29a1a" strokeWidth="1.4" />;
    case 'pao': return <path d="M-24 14Q-30 -14 0 -16Q30 -14 24 14Z" fill="#e0b070" stroke="#a9772f" strokeWidth="1.4" />;
    case 'molho': return <g><circle r="17" fill="#fff" stroke="#e2e6ed" strokeWidth="1.4" /><circle r="11" fill="#b5381f" /><circle cx="-3" cy="-3" r="3" fill="#fff" fillOpacity=".5" /></g>;
    case 'tomate': return <g><circle r="16" fill="#e04a35" stroke="#b72f1f" strokeWidth="1.4" /><circle r="8" fill="#f0816f" fillOpacity=".55" /></g>;
    case 'alface': return <path d="M-22 6Q-26 -14 -4 -16Q18 -20 24 -2Q22 14 -2 14Q-18 14 -22 6Z" fill="#6fba68" stroke="#3b8a45" strokeWidth="1.3" />;
    case 'bacon': return <path d="M-26 -5Q-16 -12 -6 -5T14 -5T26 -5V5Q16 12 6 5T-14 5T-26 5Z" fill="#c3513b" stroke="#8a2f1f" strokeWidth="1.2" />;
    default: { const h = semente(nome) % 360; return <g><circle r="17" fill={`hsl(${h} 55% 62%)`} stroke={`hsl(${h} 50% 40%)`} strokeWidth="1.4" /><text textAnchor="middle" y="5" fontSize="15" fontWeight="700" fill="#fff" fontFamily="inherit">{String(nome || '?').trim().charAt(0).toUpperCase()}</text></g>; }
  }
}

export default function Prato({ ings, animado = true }) {
  const u = useUid();
  const n = ings.length, m = Math.max(n - 1, 0);
  // O primeiro ingrediente (o principal) fica ao centro, maior; os restantes à volta.
  const lugares = useMemo(() => ings.map((g, i) => {
    if (i === 0) return n === 1 ? { x: C, y: CY, esc: 2.1 } : { x: C - 4, y: CY + 2, esc: n === 2 ? 1.9 : 1.65 };
    const a = -Math.PI / 2 + ((i - 1) + (m === 1 ? 1.5 : 0.5)) * 2 * Math.PI / m;
    return { x: C + 80 * Math.cos(a), y: CY + 78 * Math.sin(a), esc: m <= 2 ? 1.5 : m <= 4 ? 1.3 : 1.12 };
  }), [ings.map((g) => g.id).join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  const porcoes = useMemo(() => ings.flatMap((g, i) => Array.from({ length: Math.min(g.qty, 3) }, (_, c) => ({ k: `${g.id}:${c}`, v: g.v, nome: g.nome, c, ...lugares[i] }))), [ings, lugares]);
  const saindo = useSaida(porcoes);

  return (
    <svg viewBox="0 0 320 340" className={`pv-svg${animado ? '' : ' pv-still'}`} role="img" aria-label="Ilustração do prato com os ingredientes escolhidos">
      <defs>
        <radialGradient id={`${u}p`} cx=".4" cy=".35" r=".9"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d4dae4" /></radialGradient>
        <linearGradient id={`${u}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e3a255" /><stop offset="1" stopColor="#b06b25" /></linearGradient>
      </defs>
      <ellipse cx={C} cy={CY + 14} rx="150" ry="140" fill="#000" fillOpacity=".34" />
      <circle cx={C} cy={CY} r="140" fill={`url(#${u}p)`} /><circle cx={C} cy={CY} r="104" fill="#fff" stroke="#dfe4ec" strokeWidth="2" /><circle cx={C} cy={CY} r="96" fill="none" stroke="#eef1f6" strokeWidth="2" />
      {porcoes.map((p, i) => (
        <g key={p.k} transform={`translate(${p.x + p.c * 9} ${p.y - p.c * 7}) scale(${p.esc})`}>
          <g className="pv-pop" style={{ animationDelay: `${i * 40}ms` }}>{sprite(p.v, u, p.nome)}</g>
        </g>
      ))}
      {saindo.map((p) => <g key={'s' + p.uid} transform={`translate(${p.x + p.c * 9} ${p.y - p.c * 7}) scale(${p.esc})`}><g className="pv-sai">{sprite(p.v, u, p.nome)}</g></g>)}
    </svg>
  );
}
