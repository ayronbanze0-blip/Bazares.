'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Cardapio from '@/components/Cardapio';
import { api } from '@/lib/api';
import { DEMOS, MENUS } from '@/lib/demo';

// /cardapio?id=<restaurante>&mesa=4  (ids de demonstração funcionam sem backend)
function Loader() {
  const sp = useSearchParams();
  const id = sp.get('id') || 'demo';
  const mesa = /^\d{1,2}$/.test(sp.get('mesa') || '') ? sp.get('mesa') : 'Balcão';
  const [d, setD] = useState(null);
  const [erro, setErro] = useState('');
  useEffect(() => {
    const dm = DEMOS.find((x) => x[0] === id) || (id === 'demo' ? DEMOS[0] : null);
    if (dm) return setD({ demo: true, r: { id: dm[0], restaurante: dm[1] }, produtos: MENUS[dm[2]] });
    api(`/cardapio/${encodeURIComponent(id)}`).then((r) => (r.ok ? setD({ r: r.data.r, produtos: r.data.produtos }) : setErro(r.status === 404 ? 'Restaurante não encontrado.' : 'Não foi possível carregar o cardápio.')));
  }, [id]);
  if (erro) return <main className="auth"><div className="card" style={{ display: 'grid', gap: 14 }}><h1 style={{ fontSize: '1.6rem' }}>{erro}</h1><a className="btn btn-p" href="/">Voltar ao início</a></div></main>;
  if (!d) return <p className="wrap" style={{ padding: 40 }}>A carregar…</p>;
  return <Cardapio key={id} {...d} mesa={mesa} />;
}
export default function Page() { return <Suspense fallback={null}><Loader /></Suspense>; }
