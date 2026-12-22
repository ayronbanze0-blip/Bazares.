'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setToken, msgErro } from '@/lib/api';
import { wa } from '@/lib/config';
import { Logo } from './Ico';
import { TIPOS } from '@/lib/demo';
import { Button, Checkbox, InfoCard, Input, Selector } from './kit';

const TXT = {
  login: { h: 'Entra na tua conta', b: 'Entrar', url: '/auth/login' },
  registo: { h: 'Cria a tua conta', b: 'Criar conta', url: '/auth/registo' },
  cozinha: { h: 'Acesso da cozinha', b: 'Entrar na cozinha', url: '/auth/cozinha' },
};

export default function AuthForm({ modo }) {
  const t = TXT[modo], novo = modo === 'registo', coz = modo === 'cozinha';
  const router = useRouter();
  const [erro, setErro] = useState('');
  const [pend, setPend] = useState(false);
  const [ver, setVer] = useState(false);
  const [cheio, setCheio] = useState(false);
  useEffect(() => { if (novo) api('/vagas').then((r) => r.ok && setCheio(r.data.livres <= 0)); }, [novo]);

  async function submit(e) {
    e.preventDefault(); setPend(true); setErro('');
    const body = Object.fromEntries(new FormData(e.target));
    delete body.termos;
    const r = await api(t.url, { method: 'POST', body });
    setPend(false);
    if (!r.ok) return setErro(msgErro(r, 'Não foi possível continuar.'));
    setToken(r.data.token);
    if (novo) { // o plano escolhido na página de preços fica guardado para o pedido de ativação no painel
      const plano = new URLSearchParams(location.search).get('plano');
      try { plano ? localStorage.setItem('doi.plano', plano) : localStorage.removeItem('doi.plano'); } catch {}
    }
    router.push(r.data.admin ? '/admin' : coz ? '/cozinha' : '/painel');
  }
  const ajuda = wa('Olá! Preciso de ajuda para repor a palavra-passe da minha conta doI.');
  return (
    <main className="auth" id="conteudo">
      <form onSubmit={submit} className="k-card k-card--default k-card--p-md">
        <Logo />
        <h1>{t.h}</h1>
        {modo === 'registo' && <ul className="ganhos"><li>Cardápio digital com QR Code</li><li>Pedidos em tempo real</li><li>Começas grátis</li></ul>}
        {coz && <p>Usa o email do restaurante e o PIN definido pelo dono no painel.</p>}
        {novo && <>
          <Input label="O teu nome" name="nome" autoComplete="name" required maxLength={60} />
          <Input label="Nome do restaurante" name="restaurante" autoComplete="organization" required maxLength={60} />
          <Selector label="Tipo de negócio" name="tipo">{Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Selector>
        </>}
        <Input label="Email" name="email" type="email" autoComplete="email" inputMode="email" required />
        {coz
          ? <Input label="PIN" name="pin" type="password" inputMode="numeric" pattern="[0-9]{4,8}" autoComplete="one-time-code" required />
          : <Input label="Palavra-passe" name="senha" type={ver ? 'text' : 'password'} minLength={novo ? 8 : 1} autoComplete={novo ? 'new-password' : 'current-password'} required hint={novo ? 'Pelo menos 8 caracteres.' : undefined}
              right={<button type="button" className="k-input__act" onClick={() => setVer(!ver)} aria-pressed={ver}>{ver ? 'Esconder' : 'Mostrar'}</button>} />}
        {novo && <Checkbox name="termos" required>Li e aceito os <Link href="/termos" target="_blank">Termos</Link> e a <Link href="/privacidade" target="_blank">Política de privacidade</Link>.</Checkbox>}
        {cheio && <InfoCard tone="erro">Atingimos o limite de restaurantes nesta fase. Fala com o suporte para entrares na lista de espera.</InfoCard>}
        {erro && <InfoCard tone="erro">{erro}</InfoCard>}
        <Button type="submit"  disabled={pend || cheio}>{pend ? 'A processar…' : t.b}</Button>
        <p className="alt">
          {novo ? <>Já tens conta? <Link href="/login">Entrar</Link></> : coz ? <>És o dono? <Link href="/login">Entrar no painel</Link></> : <>Ainda não tens conta? <Link href="/registo">Criar conta</Link></>}
        </p>
        {modo === 'login' && <p className="alt"><Link href="/cozinha/entrar">Acesso da cozinha</Link>{ajuda && <> · <a href={ajuda} target="_blank" rel="noopener noreferrer">Esqueci a palavra-passe</a></>}</p>}
      </form>
    </main>
  );
}
