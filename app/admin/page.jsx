'use client';
import Admin from '@/components/Admin';
import { Carregando } from '@/components/ui';
import { useSessao } from '@/lib/useSessao';

export default function Page() {
  const { u, erro } = useSessao({ admin: true });
  return u ? <Admin user={u} /> : <Carregando erro={erro} />;
}
