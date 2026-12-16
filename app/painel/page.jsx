'use client';
import Painel from '@/components/Painel';
import { Carregando } from '@/components/ui';
import { useSessao } from '@/lib/useSessao';

export default function Page() {
  const { u, erro } = useSessao({ apenasDono: true });
  return u ? <Painel user={u} /> : <Carregando erro={erro} />;
}
