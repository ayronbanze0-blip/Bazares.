'use client';
import { useState } from 'react';
import { Button, Dialog } from './kit';

export default function LegalBtn() {
  const [aberto, setAberto] = useState(false);
  return <>
    <button onClick={() => setAberto(true)}>Termos e privacidade</button>
    <Dialog aberto={aberto} onClose={() => setAberto(false)} titulo="Termos e privacidade"
      descricao="Os Termos de Utilização e a Política de Privacidade da doI serão publicados antes do lançamento."
      footer={<Button onClick={() => setAberto(false)}>Entendido</Button>} />
  </>;
}
