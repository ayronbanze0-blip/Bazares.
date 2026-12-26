'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, msgErro } from '@/lib/api';
import { useConfirm } from './ui';
import { BottomSheet, Button, Card, Checkbox, Input } from './kit';

export default function Equipa() {
  const [d, setD] = useState(null);
  const [f, setF] = useState({ nome: '', pin: '', podeCancelar: false });
  const [nota, setNota] = useState('');
  const [pedir, confirmar] = useConfirm();
  const [aberto, setAberto] = useState(false);
  const carregar = useCallback(async () => { const r = await api('/painel/equipa'); if (r.ok) setD(r.data); else setNota(msgErro(r)); }, []);
  useEffect(() => { carregar(); }, [carregar]);
  async function juntar() {
    const r = await api('/painel/equipa', { method: 'POST', body: f });
    if (!r.ok) return setNota(msgErro(r));
    setF({ nome: '', pin: '', podeCancelar: false }); setNota('Funcionário adicionado.'); setAberto(false); carregar();
  }
  async function remover(x) {
    if (!(await pedir({ titulo: `Remover ${x.nome}?`, texto: 'Perde o acesso à cozinha.', ok: 'Remover', nao: 'Manter', perigo: true }))) return;
    const r = await api(`/painel/equipa/${x.id}`, { method: 'DELETE' });
    setNota(r.ok ? 'Removido.' : msgErro(r)); carregar();
  }
  return <Card className="fx">
    {confirmar}
    <h3>Equipa {d && <small>{d.equipa.length} de {d.max}</small>}</h3>
    <p>Cada funcionário entra em «Acesso da cozinha» com o email do restaurante e o seu PIN.</p>
    {d?.equipa.map((x) => <div className="fx-row" key={x.id}><span>{x.nome}{x.podeCancelar && <small> · pode cancelar</small>}</span><Button variant="ghost" size="sm" onClick={() => remover(x)}>Remover</Button></div>)}
    {d && !d.equipa.length && <p className="empty">Ainda não tens funcionários.</p>}
    <Button variant="outline" block disabled={!d || d.equipa.length >= d.max} onClick={() => { setNota(''); setAberto(true); }}>Adicionar funcionário</Button>
    {nota && !aberto && <small role="status">{nota}</small>}
    <BottomSheet aberto={aberto} onClose={() => setAberto(false)} titulo="Novo funcionário" footer={<Button block disabled={!f.nome.trim() || !/^\d{4,8}$/.test(f.pin) || (d && d.equipa.length >= d.max)} onClick={juntar}>Adicionar funcionário</Button>}>
    <Input label="Nome" value={f.nome} maxLength={40} onChange={(e) => setF({ ...f, nome: e.target.value })} />
    <Input label="PIN (4 a 8 números)" type="password" inputMode="numeric" autoComplete="new-password" value={f.pin} onChange={(e) => setF({ ...f, pin: e.target.value })} />
    <Checkbox checked={f.podeCancelar} onChange={(e) => setF({ ...f, podeCancelar: e.target.checked })}>Pode cancelar pedidos</Checkbox>
    {nota && <small role="status">{nota}</small>}
    </BottomSheet>
  </Card>;
}
