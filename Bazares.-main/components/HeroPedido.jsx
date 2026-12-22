'use client';
import { useState } from 'react';

// Demonstração do hero: o que o cliente escolhe aparece no talão da cozinha.
const EXTRAS = [['Carne extra', 40], ['Queijo extra', 20], ['Bacon', 30]];
const PASSOS = ['Enviar para a cozinha', 'Marcar como pronto', 'Fazer outro pedido'];

export default function HeroPedido() {
  const [ex, setEx] = useState([0]);
  const [fase, setFase] = useState(0);
  const total = 160 + ex.reduce((s, i) => s + EXTRAS[i][1], 0);
  const mudar = (i) => { setFase(0); setEx((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i])); };
  return <div className="hp">
    <p className="hp-t">Experimenta: monta um hambúrguer</p>
    <div className="hp-ops">{EXTRAS.map(([n, p], i) => <button key={n} type="button" aria-pressed={ex.includes(i)} onClick={() => mudar(i)}>{n}<small>+{p} MT</small></button>)}</div>
    <div className={`talao f${fase}`} aria-live="polite">
      <div className="tl hd"><b>Mesa 4</b><span>{['No telemóvel', 'Na cozinha', 'Pronto'][fase]}</span></div>
      <div className="tl"><span>1× Hambúrguer da casa</span><span>160</span></div>
      {EXTRAS.map(([n, p], i) => ex.includes(i) && <div className="tl sub" key={n}><span>+ {n}</span><span>{p}</span></div>)}
      <div className="tl tot"><span>Total</span><b>{total} MT</b></div>
    </div>
    <button type="button" className="hp-go" onClick={() => setFase((f) => (f + 1) % 3)}>{PASSOS[fase]}</button>
  </div>;
}
