'use client';
import Link from 'next/link';
import { Button, Card } from '@/components/kit';

export default function Erro({ reset }) {
  return <main className="auth"><Card  style={{ textAlign: 'center', display: 'grid', gap: 14 }}><b className="cod" aria-hidden="true">Ups</b><h1 style={{ margin: '0 auto', fontSize: 'var(--fs-2xl)' }}>Algo correu mal</h1><p>Tenta novamente. Se o problema continuar, volta mais tarde.</p><Button  onClick={reset}>Tentar novamente</Button><Button variant="outline"  href="/">Voltar ao início</Button></Card></main>;
}
