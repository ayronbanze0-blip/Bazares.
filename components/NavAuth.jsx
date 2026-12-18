'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api';
import { Button } from './kit';

export default function NavAuth() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(!!getToken()), []);
  return <div className="row">{on ? <Button size="sm"  href="/painel">Abrir painel</Button> : <><Button variant="outline" size="sm"  href="/login">Entrar</Button><Button size="sm"  href="/registo">Começar</Button></>}</div>;
}
