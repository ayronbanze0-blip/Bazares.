'use client';
import { useState } from 'react';

const FASES = [['Novos', ['recebido', 'novo']], ['A preparar', ['preparacao']], ['Prontos', ['pronto']]];

// Pedidos em curso por fase: separadores no telemóvel, três colunas no computador.
export default function Quadro({ pedidos, cartao }) {
  const [fase, setFase] = useState(0);
  return <div className="quadro">
    <div className="quadro-tabs">{FASES.map(([n, e], i) => <button key={n} type="button" aria-pressed={i === fase} onClick={() => setFase(i)}>{n}<b>{pedidos.filter((p) => e.includes(p.estado)).length}</b></button>)}</div>
    {FASES.map(([n, e], i) => { const l = pedidos.filter((p) => e.includes(p.estado)); return <section key={n} className={i === fase ? 'on' : ''} aria-label={n}>
      <h3>{n}<b>{l.length}</b></h3>{l.map(cartao)}{!l.length && <p className="empty">Nada nesta fase.</p>}</section>; })}
  </div>;
}
