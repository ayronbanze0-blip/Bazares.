'use client';
import { useRef, useState } from 'react';

// Anular / refazer. Cada entrada: { nome, anular(), refazer() } e ambas devolvem true se resultaram.
export function useHistorico(avisar) {
  const s = useRef({ feito: [], refeito: [], ocupado: false });
  const [, set] = useState(0);
  const pintar = () => set((n) => n + 1);
  const juntar = (e) => { s.current.feito = [...s.current.feito.slice(-29), e]; s.current.refeito = []; pintar(); };
  const retirar = (e) => { for (const k of ['feito', 'refeito']) s.current[k] = s.current[k].filter((x) => x !== e); pintar(); };
  async function mover(de, para, fn, texto) {
    if (s.current.ocupado) return;
    const e = s.current[de].pop();
    if (!e) return;
    s.current.ocupado = true; pintar();
    try { if (await e[fn]()) { s.current[para].push(e); avisar(`${texto}: ${e.nome}.`, true); } else avisar(`Não foi possível: ${e.nome}.`); }
    finally { s.current.ocupado = false; pintar(); }
  }
  return {
    juntar, retirar,
    anular: () => mover('feito', 'refeito', 'anular', 'Anulado'),
    refazer: () => mover('refeito', 'feito', 'refazer', 'Refeito'),
    podeAnular: s.current.feito.length > 0 && !s.current.ocupado,
    podeRefazer: s.current.refeito.length > 0 && !s.current.ocupado,
  };
}
