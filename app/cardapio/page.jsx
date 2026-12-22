'use client';
import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Cardapio from '@/components/Cardapio';
import { Carregando } from '@/components/ui';
import { api } from '@/lib/api';
import { DEMOS, MENUS } from '@/lib/demo';
import { Button, Card } from '@/components/kit';

// /cardapio?id=<restaurante>  — um único QR por restaurante. (?mesa=N de QR antigos pré-seleciona o número.)
function Loader() {
  const sp = useSearchParams();
  const id = sp.get('id') || 'demo';
  const m = parseInt(sp.get('mesa'));
  const mesaInicial = m >= 1 && m <= 100 ? m : null;
  const [d, setD] = useState(null);
  const [erro, setErro] = useState('');
  useEffect(() => {
    setD(null); setErro('');
    const dm = DEMOS.find((x) => x[0] === id) || (id === 'demo' ? DEMOS[0] : null);
    if (dm) return setD({ demo: true, r: { id: dm[0], restaurante: dm[1] }, numeros: { max: 30, ocupados: [] }, produtos: MENUS[dm[2]] });
    api(`/cardapio/${encodeURIComponent(id)}`).then((r) => (r.ok ? setD({ r: r.data.r, numeros: r.data.numeros, produtos: r.data.produtos, loja: r.data.loja }) : setErro(r.status === 404 ? 'Restaurante não encontrado.' : 'Não foi possível carregar o cardápio.')));
  }, [id]);
  if (erro) return <main className="auth"><Card  style={{ display: 'grid', gap: 14 }}><h1 style={{ fontSize: 'var(--fs-2xl)' }}>{erro}</h1><Button  onClick={() => location.reload()}>Tentar de novo</Button><Button variant="outline"  href="/">Voltar ao início</Button></Card></main>;
  if (!d) return <Carregando />;
  return <Cardapio key={id} {...d} mesaInicial={mesaInicial} />;
}
export default function Page() { return <Suspense fallback={<Carregando />}><Loader /></Suspense>; }
