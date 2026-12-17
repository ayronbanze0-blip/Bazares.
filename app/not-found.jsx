import Link from 'next/link';
import { Logo } from '@/components/Ico';

export const metadata = { title: 'Página não encontrada — doI' };
export default function NotFound() {
  return <main className="auth"><div className="card" style={{ textAlign: 'center', display: 'grid', gap: 14 }}><Logo /><b className="cod" aria-hidden="true">404</b><h1 style={{ margin: '0 auto' }}>Página não encontrada</h1><p>A ligação pode estar errada ou o restaurante já não existe.</p><Link className="btn btn-p" href="/">Voltar ao início</Link></div></main>;
}
