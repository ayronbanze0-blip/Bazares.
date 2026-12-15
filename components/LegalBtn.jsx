'use client';
import { useRef } from 'react';

export default function LegalBtn() {
  const d = useRef(null);
  return <>
    <button onClick={() => d.current?.showModal()}>Termos e privacidade</button>
    <dialog ref={d} className="dlg" onClick={(e) => e.target === d.current && d.current.close()}>
      <h3>Termos e privacidade</h3>
      <p style={{ marginTop: 8 }}>Os Termos de Utilização e a Política de Privacidade da doI serão publicados antes do lançamento.</p>
      <button className="btn btn-p" style={{ marginTop: 18 }} onClick={() => d.current?.close()}>Entendido</button>
    </dialog>
  </>;
}
