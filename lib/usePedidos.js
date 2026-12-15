'use client';
import { useCallback, useEffect, useState, useRef } from 'react';
import { api } from './api';
import { useLive } from './live';
import { alerta } from './pedidos';

// Pedidos do restaurante em tempo real (painel e cozinha). `completo` = com menu e config (painel).
// O Socket.IO avisa na hora; o polling fica como rede de segurança (30 s ligado, 8 s sem ligação).
export function usePedidos(completo) {
  const [db, setDb] = useState(null);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState(null);
  const [, tick] = useState(0);
  const novos = useRef(null), prontos = useRef(null);

  const load = useCallback(async () => {
    try {
      const r = await api(completo ? '/painel' : '/painel?pedidos=1');
      if (r.status === 401) return (location.href = '/login');
      if (!r.ok) throw 0;
      const d = r.data;
      const rec = d.pedidos.filter((p) => ['recebido', 'novo'].includes(p.estado)).length;
      if (novos.current !== null && rec > novos.current) alerta(880);
      novos.current = rec;
      const pr = d.pedidos.filter((p) => p.estado === 'pronto');
      if (prontos.current) {
        const n = pr.filter((p) => !prontos.current.has(p.id));
        if (n.length) { alerta(660, 2); setAviso(`Pronto para entregar: ${n.map((p) => `#${p.id} (Nº ${p.mesa})`).join(', ')}`); }
      }
      prontos.current = new Set(pr.map((p) => p.id));
      setDb(d); setErro('');
    } catch { setErro('Sem ligação ao servidor. A tentar de novo…'); }
  }, [completo]);

  const ligado = useLive({ staff: true, on: () => load() });
  useEffect(() => { load(); const t = setInterval(() => { load(); tick((x) => x + 1); }, ligado ? 3e4 : 8e3); return () => clearInterval(t); }, [load, ligado]);
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), 1e4); return () => clearTimeout(t); }, [aviso]);

  const patch = async (body) => { await api('/painel', { method: 'PATCH', body }); load(); };
  return { db, erro, ligado, aviso, load, patch };
}
