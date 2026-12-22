'use client';
import { useEffect, useState } from 'react';
import { api, clearToken, getToken } from './api';

// Valida a sessão. `apenasDono`: a conta da cozinha é reencaminhada para /cozinha.
export function useSessao({ apenasDono = false, admin = false } = {}) {
  const [u, setU] = useState(null);
  const [erro, setErro] = useState('');
  useEffect(() => {
    if (!getToken()) { location.replace('/login'); return; }
    api('/auth/me').then((r) => {
      if (r.status === 0) return setErro('Sem ligação ao servidor. Verifica a internet e recarrega a página.');
      if (!r.ok) { clearToken(); location.replace('/login'); return; }
      if (admin) { if (r.data.role !== 'admin') { location.replace('/painel'); return; } setU(r.data); return; }
      if (r.data.role === 'admin') { location.replace('/admin'); return; }
      if (apenasDono && r.data.role === 'cozinha') { location.replace('/cozinha'); return; }
      setU(r.data);
    });
  }, [apenasDono, admin]);
  return { u, erro };
}
