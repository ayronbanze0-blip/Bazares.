'use client';
import { useState } from 'react';

// Gráfico de linha. dados: [{ v: número, t: descrição do ponto }]. Tocar num ponto mostra o valor.
export default function Grafico({ titulo, vazio, dados }) {
  const [sel, setSel] = useState(null);
  const max = Math.max(0, ...dados.map((d) => d.v));
  if (!max) return <p className="empty">{vazio}</p>;
  const x = (i) => (dados.length > 1 ? (i / (dados.length - 1)) * 300 : 150);
  const y = (v) => 96 - (v / max) * 90;
  const linha = dados.map((d, i) => `${i ? 'L' : 'M'}${x(i)} ${y(d.v)}`).join('');
  const atual = dados[sel] ? sel : dados.findIndex((d) => d.v === max);
  return <figure className="graf">
    <figcaption aria-live="polite">{dados[atual].t}</figcaption>
    <svg viewBox="0 0 300 100" preserveAspectRatio="none" role="img" aria-label={titulo}>
      {[6, 51, 96].map((g) => <path key={g} className="gl" d={`M0 ${g}H300`} />)}
      <path className="ar" d={`${linha}L${x(dados.length - 1)} 96L${x(0)} 96Z`} />
      <path className="ln" d={linha} />
      <path className="pt" d={`M${x(atual)} ${y(dados[atual].v)}h0`} />
      {dados.map((d, i) => <rect key={i} x={x(i) - 150 / dados.length} width={300 / dados.length} height="100" fill="transparent" onPointerDown={() => setSel(i)} onPointerEnter={() => setSel(i)} />)}
    </svg>
  </figure>;
}
