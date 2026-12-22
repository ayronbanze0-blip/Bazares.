'use client';
import { memo, useMemo } from 'react';
import Burger from './Burger';
import Pizza from './Pizza';
import Cafe from './Cafe';
import Prato from './Prato';
import { comVisual, estiloDe } from '@/lib/visual';

const DESENHO = { burger: Burger, pizza: Pizza, cafe: Cafe, prato: Prato };

// Ilustração do que o cliente está a montar. `ings`: [{ id, nome, v, qty, max }] (qty = escolha atual).
// `animado={false}` para miniaturas (carrinho, cozinha): sem entradas nem saídas.
function Preview({ ings, estilo, animado = true, className = '' }) {
  const lista = useMemo(() => comVisual(ings), [ings]);
  const Arte = DESENHO[estilo || estiloDe(lista)] || Prato;
  return <div className={`pvw ${className}`}><Arte ings={lista} animado={animado} /></div>;
}
export default memo(Preview);

// Miniatura a partir do que o servidor guarda no pedido: viz = [[desenho, quantidade], …].
export function PreviewViz({ viz, estilo, className = '' }) {
  const ings = useMemo(() => (viz || []).map(([v, qty], i) => ({ id: `${v}${i}`, nome: v, v, qty, max: qty })), [viz]);
  return <Preview ings={ings} estilo={estilo} animado={false} className={className} />;
}
