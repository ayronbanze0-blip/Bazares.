'use client';
import { useMemo } from 'react';
import { useSaida, useUid } from './util';

// Copo de vidro com camadas: calda no fundo, café, leite e chantilly por cima (com a calda a escorrer).
// Cada camada é um retângulo de altura-base 100 escalado em Y, por isso cresce e encolhe a deslizar.
const X0 = 98, X1 = 222, TOPO = 112, FUNDO = 270, UTIL = FUNDO - TOPO - 8;
const COR = { cara: ['#d98a2b', '#a85d12'], esp: ['#4a2a18', '#2a150a'], leite: ['#f6e8d4', '#e4cfae'], chant: ['#ffffff', '#efe6dc'] };
const UNI = { cara: 12, esp: 30, leite: 38 };

export default function Cafe({ ings, animado = true }) {
  const u = useUid();
  const q = (v) => ings.filter((g) => g.v === v).reduce((s, g) => s + g.qty, 0);
  const camadas = useMemo(() => {
    const L = [], alt = Object.fromEntries(['cara', 'esp', 'leite'].map((v) => [v, q(v) * UNI[v]]));
    const tot = alt.cara + alt.esp + alt.leite, k = tot > UTIL ? UTIL / tot : 1;
    let y = FUNDO - 6;
    ['cara', 'esp', 'leite'].forEach((v) => { const h = alt[v] * k; if (h > 0) { y -= h; L.push({ k: v, v, y, h }); } });
    return L;
  }, [ings]); // eslint-disable-line react-hooks/exhaustive-deps
  const topo = camadas.length ? camadas[camadas.length - 1].y : FUNDO - 6;
  const chant = q('chant'), calda = q('cara');
  const saindo = useSaida(camadas);

  return (
    <svg viewBox="0 0 320 340" className={`pv-svg${animado ? '' : ' pv-still'}`} role="img" aria-label="Ilustração do café com os ingredientes escolhidos">
      <defs>
        <clipPath id={`${u}k`}><path d={`M${X0} ${TOPO}H${X1}L${X1 - 12} ${FUNDO - 14}Q${X1 - 14} ${FUNDO} ${X1 - 30} ${FUNDO}H${X0 + 30}Q${X0 + 14} ${FUNDO} ${X0 + 12} ${FUNDO - 14}Z`} /></clipPath>
        <linearGradient id={`${u}v`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".25" stopColor="#fff" stopOpacity=".08" /><stop offset=".8" stopColor="#fff" stopOpacity=".05" /><stop offset="1" stopColor="#fff" stopOpacity=".35" /></linearGradient>
        {Object.entries(COR).map(([v, [a, b]]) => <linearGradient key={v} id={`${u}${v}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>)}
      </defs>
      <ellipse cx="160" cy="292" rx="116" ry="16" fill="#000" fillOpacity=".35" />
      <ellipse cx="160" cy="284" rx="108" ry="13" fill="#eef1f5" /><ellipse cx="160" cy="281" rx="86" ry="8" fill="#fff" />
      <g className="pv-vapor" aria-hidden="true">{[134, 160, 186].map((x, i) => <path key={x} className="pv-fumo" style={{ animationDelay: `${i * 0.7}s` }} d={`M${x} 96Q${x - 9} 82 ${x} 68T${x} 40`} stroke="#fff" strokeOpacity=".5" strokeWidth="4" fill="none" strokeLinecap="round" />)}</g>
      <g clipPath={`url(#${u}k)`}>
        <rect x={X0} y={TOPO} width={X1 - X0} height={FUNDO - TOPO} fill="#fff" fillOpacity=".06" />
        {camadas.map((c) => <rect key={c.k} className="pv-fatia" x={X0 - 2} y="0" width={X1 - X0 + 4} height="100" fill={`url(#${u}${c.v})`} style={{ transform: `translateY(${c.y}px) scaleY(${c.h / 100})` }} />)}
        {saindo.map((c) => <rect key={'s' + c.uid} className="pv-out" x={X0 - 2} y="0" width={X1 - X0 + 4} height="100" fill={`url(#${u}${c.v})`} style={{ transform: `translateY(${c.y}px) scaleY(${c.h / 100})`, transition: 'none' }} />)}
      </g>
      {chant > 0 && <g className="pv-pop" key={'ch' + chant} style={{ transformOrigin: `160px ${topo}px` }}>
        <path d={`M${X0 + 4} ${topo}Q${X0 - 6} ${topo - 14} ${X0 + 22} ${topo - 24}Q${X0 + 30} ${topo - 44} 160 ${topo - 44 - chant * 8}Q${X1 - 30} ${topo - 44} ${X1 - 22} ${topo - 24}Q${X1 + 6} ${topo - 14} ${X1 - 4} ${topo}Z`} fill={`url(#${u}chant)`} />
        <path d={`M${X0 + 24} ${topo - 14}Q160 ${topo - 26} ${X1 - 24} ${topo - 14}M${X0 + 44} ${topo - 30}Q160 ${topo - 42} ${X1 - 44} ${topo - 30}`} stroke="#e3d8cc" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        {calda > 0 && <path d={`M${X0 + 34} ${topo - 26}l16 10 14 -14 16 14 14 -16 16 14 14 -12`} stroke="#c9741c" strokeWidth={2 + calda * 1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </g>}
      <path d={`M${X0} ${TOPO}H${X1}L${X1 - 12} ${FUNDO - 14}Q${X1 - 14} ${FUNDO} ${X1 - 30} ${FUNDO}H${X0 + 30}Q${X0 + 14} ${FUNDO} ${X0 + 12} ${FUNDO - 14}Z`} fill={`url(#${u}v)`} stroke="#fff" strokeOpacity=".55" strokeWidth="2" />
      <path d={`M${X0 + 8} ${TOPO + 10}L${X0 + 16} ${FUNDO - 20}`} stroke="#fff" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" />
      <path d={`M${X1} ${TOPO + 26}Q${X1 + 40} ${TOPO + 30} ${X1 + 36} ${TOPO + 62}Q${X1 + 30} ${TOPO + 92} ${X1 - 14} ${TOPO + 96}`} stroke="#fff" strokeOpacity=".6" strokeWidth="7" fill="none" strokeLinecap="round" />
    </svg>
  );
}
