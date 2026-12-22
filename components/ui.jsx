'use client';
import { useCallback, useEffect, useState } from 'react';
import Toast from './kit/Toast';
import { Modal } from './kit/Modal';
import { Button, Dialog } from './kit/controls';
import { Card } from './kit/cards';

export { Modal };

// Substitui confirm(): `const [pedir, el] = useConfirm()`; `if (await pedir({ titulo, texto, ok }))`.
export function useConfirm() {
  const [st, setSt] = useState(null);
  const pedir = useCallback((opts) => new Promise((res) => setSt({ ...opts, res })), []);
  const fechar = (v) => { st?.res(v); setSt(null); };
  const el = (
    <Dialog aberto={!!st} onClose={() => fechar(false)} titulo={st?.titulo} descricao={st?.texto}
      footer={st && <><Button variant="outline" onClick={() => fechar(false)}>{st.nao || 'Voltar'}</Button><Button variant={st.perigo ? 'danger' : 'primary'} onClick={() => fechar(true)}>{st.ok || 'Confirmar'}</Button></>} />
  );
  return [pedir, el];
}

// Aviso temporário (substitui alert()): `const [avisar, el] = useToast()`; `avisar('texto', true)` = sucesso.
export function useToast() {
  const [t, setT] = useState(null);
  useEffect(() => { if (!t) return; const id = setTimeout(() => setT(null), 6000); return () => clearTimeout(id); }, [t]);
  const avisar = useCallback((texto, ok = false) => setT({ texto, ok, k: Date.now() }), []);
  const el = t ? <div className="k-toasts"><Toast key={t.k} texto={t.texto} tone={t.ok ? 'ok' : 'erro'} onClose={() => setT(null)} /></div> : null;
  return [avisar, el];
}

// Estado de carregamento com esqueleto (em vez de "A carregar…").
export function Carregando({ erro }) {
  if (erro) return <main className="auth"><Card  style={{ display: 'grid', gap: 12 }}><p role="alert">{erro}</p><Button onClick={() => location.reload()}>Recarregar</Button></Card></main>;
  return <div className="wrap sk-wrap" role="status" aria-label="A carregar"><i className="sk" style={{ height: 28, width: '40%' }} /><i className="sk" style={{ height: 96 }} /><i className="sk" style={{ height: 96 }} /><i className="sk" style={{ height: 96 }} /></div>;
}
