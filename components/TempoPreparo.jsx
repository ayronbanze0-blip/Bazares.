'use client';
import { useState } from 'react';
import { api, msgErro } from '@/lib/api';
import { Button, Card, Input } from './kit';

export default function TempoPreparo({ inicial, onFim }) {
  const [v, setV] = useState(inicial ?? '');
  const [nota, setNota] = useState('');
  async function guardar() {
    const r = await api('/painel', { method: 'PATCH', body: { kind: 'tempo', minutos: v === '' ? null : Number(v) } });
    setNota(r.ok ? 'Guardado.' : msgErro(r)); if (r.ok) onFim?.();
  }
  return <Card><Input label="Tempo estimado de preparação (min)" type="number" min="1" max="180" inputMode="numeric" value={v} onChange={(e) => setV(e.target.value)} />
    <Button variant="outline" size="sm" onClick={guardar}>Guardar tempo</Button>{nota && <small role="status">{nota}</small>}</Card>;
}
