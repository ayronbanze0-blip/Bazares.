'use client';
import Ico from '../Ico';

// Aviso do sistema DOI. `tone`: ok | erro | info. A barra inferior mostra o tempo até desaparecer.
const ICONE = { ok: 'check', erro: 'alert', info: 'info' };

export default function Toast({ texto, tone = 'erro', onClose, duracao = 6000 }) {
  return (
    <div className={`k-toast k-toast--${tone}`} role={tone === 'erro' ? 'alert' : 'status'}>
      <span className="k-toast__ico"><Ico n={ICONE[tone] || 'info'} s={18} /></span>
      <p className="k-toast__txt">{texto}</p>
      {onClose && <button type="button" className="k-toast__x" onClick={onClose} aria-label="Fechar aviso"><Ico n="x" s={16} /></button>}
      <i className="k-toast__bar" style={{ animationDuration: `${duracao}ms` }} aria-hidden="true" />
    </div>
  );
}
