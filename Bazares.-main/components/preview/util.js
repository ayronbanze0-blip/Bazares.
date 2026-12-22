'use client';
import { useEffect, useId, useRef, useState } from 'react';

// Identificador único por desenho (para os gradientes não colidirem quando há vários desenhos na página).
export const useUid = () => 'g' + useId().replace(/[^a-zA-Z0-9_-]/g, '');

// Pseudo-aleatório repetível: as peças ficam sempre no mesmo sítio ao subir e descer a quantidade.
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export const semente = (txt) => [...String(txt)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

// Camadas que saem com animação: quando uma camada desaparece da lista, fica mais um instante a voar para fora.
let uid = 0;
export function useSaida(camadas, ms = 420) {
  const ant = useRef(new Map());
  const [saindo, setSaindo] = useState([]);
  useEffect(() => {
    const agora = new Set(camadas.map((c) => c.k));
    const idas = [...ant.current.values()].filter((c) => !agora.has(c.k)).map((c) => ({ ...c, uid: ++uid }));
    ant.current = new Map(camadas.map((c) => [c.k, c]));
    if (!idas.length) return;
    setSaindo((s) => [...s, ...idas]);
    const t = setTimeout(() => setSaindo((s) => s.filter((x) => !idas.some((i) => i.uid === x.uid))), ms);
    return () => clearTimeout(t);
  }, [camadas, ms]);
  return saindo;
}

// Deteta a primeira apresentação (as camadas entram em cascata) e mudanças (o conjunto assenta com um pequeno salto).
export function useAssentar(chave) {
  const primeira = useRef(true), n = useRef(0), ult = useRef(chave);
  useEffect(() => { primeira.current = false; }, []);
  if (ult.current !== chave) { ult.current = chave; n.current++; }
  return { primeira: primeira.current, salto: n.current ? `pv-assenta${n.current % 2}` : '' };
}
