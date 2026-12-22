'use client';
import Cozinha from '@/components/Cozinha';
import { Carregando } from '@/components/ui';
import { useSessao } from '@/lib/useSessao';

export default function Page() {
  const { u, erro } = useSessao();
  return u ? <Cozinha user={u} /> : <Carregando erro={erro} />;
}
