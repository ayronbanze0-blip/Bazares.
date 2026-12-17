'use client';
import Link from 'next/link';

export default function Erro({ reset }) {
  return <main className="auth"><div className="card" style={{ textAlign: 'center', display: 'grid', gap: 14 }}><b className="cod" aria-hidden="true">Ups</b><h1 style={{ margin: '0 auto', fontSize: 'var(--fs-2xl)' }}>Algo correu mal</h1><p>Tenta novamente. Se o problema continuar, volta mais tarde.</p><button className="btn btn-p" onClick={reset}>Tentar novamente</button><Link className="btn btn-g" href="/">Voltar ao início</Link></div></main>;
}
