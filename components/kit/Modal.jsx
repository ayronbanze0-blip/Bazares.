'use client';
import { useEffect, useRef } from 'react';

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
