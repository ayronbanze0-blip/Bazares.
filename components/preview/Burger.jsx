'use client';
import { useMemo } from 'react';
import { useAssentar, useSaida, useUid } from './util';

// Hambúrguer em camadas, de baixo para cima. Cada ingrediente é um desenho próprio; ao subir a quantidade
// a camada cai no sítio, ao descer sai a voar. Tudo o resto assenta com um pequeno salto.
const PISO = 311, FOLGA = -3, ALTURA_MAX = 250;
const SES = [[-56, 15, -20], [-22, 10, 14], [16, 12, -8], [50, 15, 24], [74, 24, -30], [-78, 25, 18], [-4, 22, 4], [34, 26, -14], [-40, 28, 22]];
// Ondas em n segmentos entre x=-104 e x=104: de esquerda para a direita (ida) e de volta (volta).
const IDA = (y, a, n) => { const s = 208 / n; let d = `Q${-104 + s / 2} ${y - a} ${-104 + s} ${y}`; for (let i = 2; i <= n; i++) d += ` T${-104 + i * s} ${y}`; return d; };
const VOLTA = (y, a, n) => { const s = 208 / n; let d = `Q${104 - s / 2} ${y + a} ${104 - s} ${y}`; for (let i = 2; i <= n; i++) d += ` T${104 - i * s} ${y}`; return d; };

function arte(k, u, n) {
  switch (k) {
    case 'pao-b': return { h: 26, svg: <>
      <path d="M-100 0H100V13Q100 27 84 27H-84Q-100 27 -100 13Z" fill={`url(#${u}b)`} />
      <path d="M-92 5H92" stroke="#f2cf96" strokeOpacity=".55" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-84 27Q-100 27 -100 13V9Q-96 21 -80 23H80Q96 21 100 9V13Q100 27 84 27Z" fill="#7a4414" fillOpacity=".35" /></> };
    case 'pao-t': return { h: 50, svg: <>
      <path d="M-104 50V42Q-104 0 0 0Q104 0 104 42V50Z" fill={`url(#${u}t)`} />
      <path d="M-88 22Q-80 6 -44 3" stroke="#fff" strokeOpacity=".4" strokeWidth="5" strokeLinecap="round" fill="none" />
      <g fill="#f8e7bf" stroke="#b9792f" strokeOpacity=".35" strokeWidth=".6">{SES.map(([x, y, a], i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="2.4" transform={`rotate(${a} ${x} ${y})`} />)}</g>
      <path d="M-104 44Q0 52 104 44V50H-104Z" fill="#7a4414" fillOpacity=".28" /></> };
    case 'carne': return { h: 25, svg: <>
      <rect x="-100" y="0" width="200" height="25" rx="12.5" fill={`url(#${u}p)`} />
      <path d="M-86 5H86" stroke="#9a6446" strokeOpacity=".7" strokeWidth="2.2" strokeLinecap="round" />
      <g stroke="#1c0e08" strokeOpacity=".75" strokeWidth="3.4" strokeLinecap="round">{[-72, -44, -16, 12, 40, 68].map((x) => <path key={x} d={`M${x} 9l9 7`} />)}</g>
      <g fill="#8a5a3f" fillOpacity=".7">{[[-60, 18], [-28, 20], [4, 18], [34, 20], [60, 17], [82, 14]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.5" />)}</g></> };
    case 'queijo': { const a = n % 2 ? 1 : -1; return { h: 11, svg: <>
      <path d={`M-106 0H106V6H${64 * a + 6}L${54 * a} 18Q${50 * a} 25 ${46 * a} 18L${40 * a} 6H${-40 * a}L${-46 * a} 12Q${-50 * a} 17 ${-54 * a} 12L${-58 * a} 6H-106Z`} fill={`url(#${u}q)`} />
      <path d="M-98 2H98" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" strokeLinecap="round" /></> }; }
    case 'bacon': return { h: 13, svg: <>
      <path d={`M-104 4 ${IDA(4, 6, 5)} V10 ${VOLTA(10, 6, 5)} Z`} fill="#bf4a34" />
      <path d="M-98 8Q-78 3 -58 8T-18 8T22 8T62 8T100 8" stroke="#f1b6a0" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeOpacity=".9" />
      <path d="M-98 13Q-78 8 -58 13T-18 13T22 13T62 13T100 13" stroke="#7d2a1b" strokeWidth="2" fill="none" strokeLinecap="round" strokeOpacity=".7" /></> };
    case 'ovo': return { h: 15, svg: <>
      <path d="M-98 8Q-94 0 -60 2Q-20 -2 20 2Q64 0 92 5Q104 10 90 14Q40 17 -10 15Q-70 17 -94 13Q-100 11 -98 8Z" fill="#fffaf0" stroke="#e8dcc0" strokeWidth="1" />
      <circle cx="-4" cy="6" r="10" fill={`url(#${u}y)`} /><ellipse cx="-8" cy="2.5" rx="3.4" ry="2" fill="#fff" fillOpacity=".7" /></> };
    case 'tomate': return { h: 13, svg: <>
      <rect x="-94" width="188" height="13" rx="6.5" fill={`url(#${u}m)`} />
      <g fill="#ffa595" fillOpacity=".75">{[[-62, 4.5, 11], [-14, 5, 14], [34, 4.5, 12], [66, 5, 9]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry="1.7" />)}</g></> };
    case 'alface': return { h: 15, svg: <>
      <path d={`M-104 7 ${IDA(7, 7, 9)} V12 ${VOLTA(12, 5, 9)} Z`} fill={`url(#${u}l)`} />
      <path d="M-100 6Q-90 0 -78 6T-54 6T-30 6T-6 6T18 6T42 6T66 6T90 6" stroke="#c7ecb0" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeOpacity=".8" /></> };
    case 'cebola': return { h: 8, svg: <>
      <rect x="-90" width="180" height="8" rx="4" fill="#efdaf2" /><g stroke="#b88bc4" strokeWidth="1.6" fill="none">{[-62, -20, 24, 64].map((x) => <ellipse key={x} cx={x} cy="4" rx="14" ry="2.4" />)}</g></> };
    case 'picles': return { h: 8, svg: <g>{[-66, -30, 6, 42, 74].map((x, i) => <ellipse key={x} cx={x} cy="4" rx="15" ry="4" fill={i % 2 ? '#8ea939' : '#a6c24a'} stroke="#5d7a1f" strokeWidth="1" />)}</g> };
    case 'molho': return { h: 9, svg: <>
      <rect x="-92" width="184" height="8" rx="4" fill="#f6e7bc" /><path d="M-92 4H92" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" strokeLinecap="round" />
      <path d={`M${n % 2 ? -50 : 38} 6q6 0 6 6t-6 6-6-6 6-6Z`} fill="#f6e7bc" transform="translate(0 -2) scale(1 .7)" /></> };
    default: return { h: 8, svg: <rect x="-90" width="180" height="8" rx="4" fill="#c9a36a" /> };
  }
}

// Ordem de baixo para cima. O molho reparte-se: um por baixo da carne, outro por baixo do pão de cima.
function camadas(ings) {
  const q = (v) => ings.filter((g) => g.v === v).reduce((s, g) => s + g.qty, 0), L = [];
  const rep = (v, n = q(v)) => { for (let i = 0; i < n; i++) L.push({ id: v, n: i }); };
  const com = q('pao') > 0;
  if (com) L.push({ id: 'pao-b', n: 0 });
  const molho = q('molho');
  for (let i = 0; i < molho; i += 2) L.push({ id: 'molho', n: i });
  ['carne', 'bacon', 'queijo', 'ovo', 'picles', 'cebola', 'tomate', 'alface'].forEach((v) => rep(v));
  for (let i = 1; i < molho; i += 2) L.push({ id: 'molho', n: i });
  if (com) L.push({ id: 'pao-t', n: 0 });
  return L;
}

export default function Burger({ ings, animado = true }) {
  const u = useUid();
  const base = useMemo(() => camadas(ings), [ings]);
  const { lista, escala } = useMemo(() => {
    let y = PISO, tot = 0;
    const lista = base.map((c) => { const d = arte(c.id, u, c.n); y -= d.h; const r = { k: `${c.id}:${c.n}`, d, y, ordem: tot++ }; y += FOLGA; return r; });
    const alt = PISO - y + FOLGA;
    return { lista, escala: Math.max(0.55, Math.min(1.12, ALTURA_MAX / Math.max(alt, 1))) };
  }, [base, u]);
  const saindo = useSaida(lista);
  const { primeira, salto } = useAssentar(lista.length);

  return (
    <svg viewBox="0 0 320 340" className={`pv-svg${animado ? '' : ' pv-still'}`} role="img" aria-label="Ilustração do hambúrguer com os ingredientes escolhidos">
      <defs>
        <linearGradient id={`${u}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e2a95f" /><stop offset="1" stopColor="#b9722f" /></linearGradient>
        <linearGradient id={`${u}t`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3bf74" /><stop offset=".55" stopColor="#d8953f" /><stop offset="1" stopColor="#b5702c" /></linearGradient>
        <linearGradient id={`${u}p`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6d4230" /><stop offset="1" stopColor="#2e1911" /></linearGradient>
        <linearGradient id={`${u}q`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd45e" /><stop offset="1" stopColor="#f0a920" /></linearGradient>
        <linearGradient id={`${u}m`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ee5b45" /><stop offset="1" stopColor="#c0321f" /></linearGradient>
        <linearGradient id={`${u}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#86cf7c" /><stop offset="1" stopColor="#3f9150" /></linearGradient>
        <radialGradient id={`${u}y`} cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#ffc928" /><stop offset="1" stopColor="#f08c00" /></radialGradient>
        <linearGradient id={`${u}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f6f9" /><stop offset="1" stopColor="#c3cad6" /></linearGradient>
      </defs>
      <ellipse cx="160" cy="324" rx="146" ry="10" fill="#000" fillOpacity=".38" />
      <ellipse cx="160" cy="316" rx="136" ry="13" fill={`url(#${u}s)`} />
      <ellipse cx="160" cy="312" rx="106" ry="8" fill="#fff" fillOpacity=".55" />
      <g className={`pv-escala ${salto}`} style={{ transform: `scale(${escala})`, transformOrigin: `160px ${PISO + 8}px` }}>
        <g transform="translate(160 0)">
          {lista.map(({ k, d, y, ordem }) => (
            <g key={k} className="pv-ly" style={{ transform: `translateY(${y}px)` }}>
              <g className="pv-in" style={primeira ? { animationDelay: `${ordem * 70}ms` } : undefined}>{d.svg}</g>
            </g>
          ))}
          {saindo.map(({ uid, d, y }) => <g key={'s' + uid} className="pv-ly" style={{ transform: `translateY(${y}px)`, transition: 'none' }}><g className="pv-out">{d.svg}</g></g>)}
        </g>
      </g>
    </svg>
  );
}
