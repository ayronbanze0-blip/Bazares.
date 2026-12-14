import { Logo } from '@/components/Ico';
export default function NotFound() {
  return <main className="auth"><div className="card" style={{ textAlign: 'center', display: 'grid', gap: 14 }}><Logo /><h1 style={{ margin: '0 auto' }}>Página não encontrada</h1><p>A ligação pode estar errada ou o restaurante já não existe.</p><a className="btn btn-p" href="/">Voltar ao início</a></div></main>;
}
