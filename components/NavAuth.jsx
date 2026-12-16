'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api';

export default function NavAuth() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(!!getToken()), []);
  return <div className="row">{on ? <Link className="btn btn-p btn-sm" href="/painel">Abrir painel</Link> : <><Link className="btn btn-g btn-sm" href="/login">Entrar</Link><Link className="btn btn-p btn-sm" href="/registo">Começar</Link></>}</div>;
}
