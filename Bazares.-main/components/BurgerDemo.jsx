'use client';
import { useRouter } from 'next/navigation';
import Builder from './Builder';
import { demoProduto } from '@/lib/demo';

// Demonstração na landing: o visitante monta o hambúrguer e vê-o a mudar. No fim segue para o cardápio de demonstração.
export default function BurgerDemo() {
  const router = useRouter();
  return <Builder inline produto={demoProduto} restaurante="Burger Casa" labelOk="Pedir no cardápio de demonstração" onAdd={() => router.push('/cardapio?id=burger-casa&mesa=4')} />;
}
