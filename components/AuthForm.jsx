'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setToken } from '@/lib/api';
import { Logo } from './Ico';
import { TIPOS } from '@/lib/demo';

export default function AuthForm({ modo }) {
  const novo = modo === 'registo';
  const router = useRouter();
  const [erro, setErro] = useState('');
  const [pend, setPend] = useState(false);

  async function submit(e) {
    e.preventDefault(); setPend(true); setErro('');
    const r = await api(novo ? '/auth/registo' : '/auth/login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
    setPend(false);
    if (!r.ok) return setErro(r.status === 0 ? 'Sem ligação ao servidor. Tenta novamente.' : r.data?.erro || 'Não foi possível continuar.');
    setToken(r.data.token); router.push('/painel');
  }
  return (
    <main className="auth">
      <form onSubmit={submit} className="card">
        <Logo />
        <h1>{novo ? 'Cria a tua conta' : 'Entra na tua conta'}</h1>
        {novo && <>
          <label className="fld">O teu nome<input name="nome" autoComplete="name" required /></label>
          <label className="fld">Nome do restaurante<input name="restaurante" autoComplete="organization" required /></label>
          <label className="fld">Tipo de negócio<select name="tipo">{Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        </>}
        <label className="fld">Email<input name="email" type="email" autoComplete="email" required /></label>
        <label className="fld">Palavra-passe<input name="senha" type="password" minLength={novo ? 8 : 1} autoComplete={novo ? 'new-password' : 'current-password'} required /></label>
        {erro && <p className="msg" role="alert">{erro}</p>}
        <button className="btn btn-p" disabled={pend}>{pend ? 'A processar…' : novo ? 'Criar conta' : 'Entrar'}</button>
        <p className="alt">{novo ? <>Já tens conta? <a href="/login">Entrar</a></> : <>Ainda não tens conta? <a href="/registo">Criar conta</a></>}</p>
      </form>
    </main>
  );
}
