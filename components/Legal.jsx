import Link from 'next/link';
import { Logo } from './Ico';

// Moldura das páginas legais (Termos e Privacidade).
export default function Legal({ titulo, atualizado, children }) {
  return (
    <>
      <header className="nav"><div className="wrap"><Logo /><Link className="btn btn-g btn-sm" href="/">Voltar</Link></div></header>
      <main className="wrap legal" id="conteudo">
        <h1>{titulo}</h1>
        <p className="meta">Última atualização: {atualizado}</p>
        {children}
      </main>
    </>
  );
}
