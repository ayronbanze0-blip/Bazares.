import Link from 'next/link';
import { Logo } from './Ico';
import { Button } from './kit';

// Moldura das páginas legais (Termos e Privacidade).
export default function Legal({ titulo, atualizado, children }) {
  return (
    <>
      <header className="nav"><div className="wrap"><Logo /><Button variant="outline" size="sm"  href="/">Voltar</Button></div></header>
      <main className="wrap legal" id="conteudo">
        <h1>{titulo}</h1>
        <p className="meta">Última atualização: {atualizado}</p>
        {children}
      </main>
    </>
  );
}
