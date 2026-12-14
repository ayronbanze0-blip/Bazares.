'use client';
import { useEffect, useState } from 'react';
import { getToken } from '@/lib/api';

export default function NavAuth() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(!!getToken()), []);
  return <div className="row">{on ? <a className="btn btn-p btn-sm" href="/painel">Abrir painel</a> : <><a className="btn btn-g btn-sm" href="/login">Entrar</a><a className="btn btn-p btn-sm" href="/registo">Começar</a></>}</div>;
}
