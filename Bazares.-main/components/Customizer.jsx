'use client';
import { Fragment, useEffect, useState } from 'react';
import Ico from './Ico';
import { MENUS, fmt } from '@/lib/demo';
import { Button } from './kit';

// Personalizador reutilizado na landing e no cardápio: o preço acompanha cada escolha.
export default function Customizer({ produto, onAdd, onChange, label = 'Adicionar ao pedido' }) {
  const [ings, setIngs] = useState(produto.ings);
  const [extras] = useState(() => new Set(produto.ings.filter((i) => i.min === 0 && i.qty === 0).map((i) => i.id))); // começam a 0 = extras
  useEffect(() => { onChange?.(ings); }, [ings, onChange]);
  const total = ings.reduce((s, i) => s + i.preco * i.qty, 0);
  const set = (id, d) => setIngs(ings.map((i) => (i.id === id ? { ...i, qty: Math.min(i.max, Math.max(i.min, i.qty + d)) } : i)));
  return (
    <div className="cz">
      <div className="ings">
        {ings.map((i, k) => (
          <Fragment key={i.id}>{extras.has(i.id) && !extras.has(ings[k - 1]?.id) && <p className="grp">Extras</p>}
          <div className="ing">
            <div className="n"><b>{i.nome}</b><small>{i.preco} MT{i.max > 1 ? ` · até ${i.max}` : ''}</small></div>
            <div className="step">
              <button onClick={() => set(i.id, -1)} disabled={i.qty <= i.min} aria-label={`Remover ${i.nome}`}><Ico n="minus" s={18} /></button>
              <output aria-live="polite">{i.qty}</output>
              <button onClick={() => set(i.id, 1)} disabled={i.qty >= i.max} aria-label={`Adicionar ${i.nome}`}><Ico n="plus" s={18} /></button>
            </div>
          </div></Fragment>
        ))}
      </div>
      <div className="total"><small>Preço do prato</small><b>{fmt(total)}</b></div>
      {onAdd && <Button  onClick={() => onAdd({ produtoId: produto.id, nome: `${produto.nome} (personalizado)`, preco: total, qty: 1, ings: Object.fromEntries(ings.map((i) => [i.id, i.qty])) })}>{label}</Button>}
    </div>
  );
}
export const demoProduto = MENUS.hamburgaria[0];
