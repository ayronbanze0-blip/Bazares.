'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

// Janela modal real (<dialog>.showModal): foco preso, Esc fecha, fundo bloqueado.
export function Modal({ aberto, onClose, children, className = 'dlg', label, bloquear = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);
  return (
    <dialog ref={ref} className={className} aria-label={label} onClose={() => onClose?.()} onCancel={(e) => bloquear && e.preventDefault()} onClick={(e) => !bloquear && e.target === ref.current && onClose?.()}>
      {aberto && children}
    </dialog>
  );
}

// Substitui confirm(): `const [pedir, el] = useConfirm()`; `if (await pedir({ titulo, texto, ok }))`.
export function useConfirm() {
  const [st, setSt] = useState(null);
  const pedir = useCallback((opts) => new Promise((res) => setSt({ ...opts, res })), []);
  const fechar = (v) => { st?.res(v); setSt(null); };
  const el = (
    <Modal aberto={!!st} onClose={() => fechar(false)} label={st?.titulo}>
      {st && <div className="cf">
        <h3>{st.titulo}</h3>
        {st.texto && <p>{st.texto}</p>}
        <div className="row"><button className="btn btn-g" style={{ flex: 1 }} onClick={() => fechar(false)}>{st.nao || 'Voltar'}</button><button className={`btn ${st.perigo ? 'btn-d' : 'btn-p'}`} style={{ flex: 1 }} onClick={() => fechar(true)}>{st.ok || 'Confirmar'}</button></div>
      </div>}
    </Modal>
  );
  return [pedir, el];
}

// Aviso temporário (substitui alert()): `const [avisar, el] = useToast()`; `avisar('texto', true)` = sucesso.
export function useToast() {
  const [t, setT] = useState(null);
  useEffect(() => { if (!t) return; const id = setTimeout(() => setT(null), 6000); return () => clearTimeout(id); }, [t]);
  const avisar = useCallback((texto, ok = false) => setT({ texto, ok, k: Date.now() }), []);
  const el = t ? <p key={t.k} className={`toast msg${t.ok ? ' ok' : ''}`} role={t.ok ? 'status' : 'alert'}>{t.texto}</p> : null;
  return [avisar, el];
}

// Estado de carregamento com esqueleto (em vez de "A carregar…").
export function Carregando({ erro }) {
  if (erro) return <main className="auth"><div className="card" style={{ display: 'grid', gap: 12 }}><p role="alert">{erro}</p><button className="btn btn-p" onClick={() => location.reload()}>Recarregar</button></div></main>;
  return <div className="wrap sk-wrap" role="status" aria-label="A carregar"><i className="sk" style={{ height: 28, width: '40%' }} /><i className="sk" style={{ height: 96 }} /><i className="sk" style={{ height: 96 }} /><i className="sk" style={{ height: 96 }} /></div>;
}
