'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Ico from './Ico';
import { Button } from './kit';

const LINKS = [['#funcionalidades', 'Funcionalidades'], ['#como-funciona', 'Como funciona'], ['#restaurantes', 'Para restaurantes'], ['#demonstracao', 'Demonstração'], ['#precos', 'Preços']];

// Ligações do topo: linha no computador, botão hambúrguer + gaveta no telemóvel.
export default function NavMenu() {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (!open) return; const f = (e) => e.key === 'Escape' && setOpen(false); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [open]);
  return <>
    <nav className="links" aria-label="Principal">{LINKS.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</nav>
    <button className="burger" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} aria-controls="drawer" onClick={() => setOpen(!open)}><Ico n={open ? 'x' : 'menu'} s={24} /></button>
    <nav className={`drawer${open ? ' open' : ''}`} id="drawer" aria-label="Menu móvel" inert={!open}>
      {LINKS.map(([h, t]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
      <Button variant="outline"  href="/login">Entrar</Button>
      <Button  href="/registo">Começar gratuitamente</Button>
    </nav>
  </>;
}
