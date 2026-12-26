'use client';
import { useState } from 'react';
import { api, msgErro } from '@/lib/api';
import { BottomSheet, Button, Input, Stepper } from './kit';

export default function Combos({ produtos, onFim }) {
  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [q, setQ] = useState({});
  const [nota, setNota] = useState('');
  const [aberto, setAberto] = useState(false);
  const simples = produtos.filter((p) => !p.custom && !p.combo);
  const unidades = Object.values(q).reduce((s, n) => s + n, 0);
  const separado = simples.reduce((s, p) => s + p.preco * (q[p.id] || 0), 0);
  const falta = !nome.trim() || preco === '' || unidades < 2;
  async function criar() {
    const itens = Object.entries(q).filter(([, n]) => Number(n) > 0).map(([produtoId, n]) => ({ produtoId, qty: Number(n) }));
    const r = await api('/painel/combos', { method: 'POST', body: { nome, preco: preco === '' ? null : Number(preco), itens } });
    if (!r.ok) return setNota(msgErro(r));
    setNome(''); setPreco(''); setQ({}); setNota(''); setAberto(false); onFim?.();
  }
  if (!simples.length) return null;
  return <>
    <Button variant="outline" block onClick={() => setAberto(true)}>Criar combo</Button>
    <BottomSheet aberto={aberto} onClose={() => setAberto(false)} titulo="Novo combo" footer={<Button block disabled={falta} onClick={criar}>Criar combo</Button>}>
    <Input label="Nome do combo" value={nome} maxLength={60} onChange={(e) => setNome(e.target.value)} />
    <Input label="Preço (MT)" type="number" min="0" inputMode="numeric" value={preco} onChange={(e) => setPreco(e.target.value)} />
    <div>{simples.map((p) => <div className="fx-row" key={p.id}><span>{p.nome}</span><Stepper label={`Quantidade de ${p.nome}`} value={q[p.id] || 0} max={10} onChange={(n) => setQ({ ...q, [p.id]: n })} /></div>)}</div>
    {unidades > 0 && <p>Em separado custaria {separado.toLocaleString('pt-PT')} MT.</p>}
    <small role="status">{nota || (falta ? 'Indica o nome, o preço e pelo menos 2 unidades.' : '')}</small>
    </BottomSheet></>;
}
