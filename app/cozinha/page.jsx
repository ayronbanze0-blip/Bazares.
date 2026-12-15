'use client';
import { useEffect, useState } from 'react';
import Cozinha from '@/components/Cozinha';
import { api, getToken } from '@/lib/api';

export default function Page() {
  const [u, setU] = useState(null);
  useEffect(() => {
    if (!getToken()) { location.href = '/login'; return; }
    api('/auth/me').then((r) => (r.ok ? setU(r.data) : (location.href = '/login')));
  }, []);
  return u ? <Cozinha user={u} /> : <p className="wrap" style={{ padding: 40 }}>A carregar…</p>;
}
