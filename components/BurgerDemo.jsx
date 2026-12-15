'use client';
import { useState } from 'react';
import Customizer from './Customizer';

// Hambúrguer desenhado em SVG: cada ingrediente é uma camada que cai para o sítio e o preço acompanha.
const FLOOR = 312, GAP = 3;
const SES = [[-52, 13, -20], [-20, 9, 12], [14, 11, -8], [46, 13, 24], [70, 20, -30], [-72, 21, 18]];
const LAYER = {
  'pao-b': { h: 24, svg: <path d="M-96 0H96V10Q96 24 80 24H-80Q-96 24-96 10Z" fill="url(#gBun)" /> },
  'pao-t': { h: 44, svg: <><path d="M-100 44V36Q-100 0 0 0Q100 0 100 36V44Z" fill="url(#gBun)" /><g fill="#f4e2bb">{SES.map(([x, y, a], k) => <ellipse key={k} cx={x} cy={y} rx="4.5" ry="2.2" transform={`rotate(${a} ${x} ${y})`} />)}</g></> },
  carne: { h: 22, svg: <rect x="-98" width="196" height="22" rx="11" fill="url(#gPat)" /> },
  queijo: { h: 9, svg: <path d="M-104 0H104V5H62L50 15 38 5H-104Z" fill="#f4b73e" /> },
  bacon: { h: 9, svg: <path d="M-100 4Q-80-2-60 4T-20 4T20 4T60 4T100 4V9Q80 15 60 9T20 9T-20 9T-60 9T-100 9Z" fill="#b5472f" /> },
  ovo: { h: 12, svg: <><ellipse rx="86" cy="6" ry="6" fill="#fbf7ee" /><circle cy="5" r="5" fill="#f2a900" /></> },
  tomate: { h: 10, svg: <rect x="-92" width="184" height="10" rx="5" fill="#d2452f" /> },
  alface: { h: 12, svg: <path d="M-102 6Q-90-2-76 6T-48 6T-20 6T8 6T36 6T64 6T92 6T102 6V10Q90 14 76 10T48 10T20 10T-8 10T-36 10T-64 10T-92 10Z" fill="url(#gLet)" /> },
  molho: { h: 7, svg: <rect x="-90" width="180" height="7" rx="3.5" fill="#ecd29b" /> },
};
const COR = { pao: '#d9a05b', carne: '#6b3b24', queijo: '#f2b93b', alface: '#5cb06a', tomate: '#d2452f', molho: '#e8cf98', bacon: '#b5472f', ovo: '#e9e2d0' };

function camadas(ings) {
  const q = (id) => ings.find((i) => i.id === id)?.qty || 0, L = [];
  if (q('pao')) L.push('pao-b');
  ['molho', 'carne', 'bacon', 'queijo', 'ovo', 'tomate', 'alface'].forEach((id) => { for (let n = 0; n < q(id); n++) L.push(id + ':' + n); });
  if (q('pao')) L.push('pao-t');
  let y = FLOOR;
  return L.map((k) => { const d = LAYER[k.split(':')[0]]; y -= d.h; const r = { k, d, y }; y -= GAP; return r; });
}

export default function BurgerDemo({ produto }) {
  const [ings, setIngs] = useState(produto.ings);
  const total = ings.reduce((s, i) => s + i.preco * i.qty, 0);
  return (
    <div className="cz2">
      <div className="view">
        <svg viewBox="0 0 320 330" role="img" aria-label="Hambúrguer com os ingredientes selecionados">
          <defs>
            <linearGradient id="gBun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e3ab66" /><stop offset="1" stopColor="#b87636" /></linearGradient>
            <linearGradient id="gPat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a3f2b" /><stop offset="1" stopColor="#37211a" /></linearGradient>
            <linearGradient id="gLet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#84cc80" /><stop offset="1" stopColor="#4f9f59" /></linearGradient>
          </defs>
          <ellipse className="floor" cx="160" cy="316" rx="118" ry="8" />
          <g transform="translate(160 0)">{camadas(ings).map(({ k, d, y }) => <g key={k} className="ly" style={{ transform: `translateY(${y}px)` }}><g className="drop">{d.svg}</g></g>)}</g>
        </svg>
        <div className="comp" aria-hidden="true">{ings.map((i) => <i key={i.id} title={i.nome} style={{ background: COR[i.id], width: (total ? (i.preco * i.qty) / total * 100 : 0) + '%' }} />)}</div>
        <p className="cap">Composição do preço</p>
      </div>
      <Customizer produto={produto} onChange={setIngs} />
    </div>
  );
}
