'use client';
import { useEffect, useState } from 'react';
import { api, apiUpload, msgErro, urlMarca } from '@/lib/api';

// Reduz a imagem no telemóvel antes de enviar.
async function reduzir(file, max) {
  const img = await createImageBitmap(file), k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  // O servidor aceita até 200 kb: baixa a qualidade até caber.
  const jpeg = (q) => new Promise((ok) => c.toBlob(ok, 'image/jpeg', q));
  let b = null;
  for (const q of [0.82, 0.7, 0.58, 0.46, 0.36]) { b = await jpeg(q); if (b && b.size <= 190 * 1024) break; }
  return b;
}

export default function Marca({ avisar }) {
  const [d, setD] = useState(null);
  const [texto, setTexto] = useState('');
  useEffect(() => { api('/painel/marca').then((r) => { if (r.ok) { setD(r.data); setTexto(r.data.marca.descricao || ''); } }); }, []);
  async function enviar(tipo, body) {
    const url = `/painel/marca/${tipo}`;
    const r = tipo === 'descricao' || tipo === 'tema' ? await api(url, { method: 'PUT', body }) : await apiUpload(url, body);
    if (r.ok) { setD((x) => ({ ...x, marca: r.data.marca })); avisar('Cardápio actualizado.', true); } else avisar(msgErro(r));
  }
  const escolher = (tipo, max) => async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { await enviar(tipo, await reduzir(f, max)); } catch { avisar('Não foi possível ler a imagem.'); } };
  if (!d) return null;
  return <>
    <h3>A cara do teu cardápio</h3>
    {!d.pode ? <p>Logótipo, capa e descrição estão disponíveis nos planos Pro e Anual.</p> : <>
      <div className="temas" role="group" aria-label="Tema do cardápio">{[['verde', 'Clássico DOI'], ['preto', 'Elegante Preto'], ['madeira', 'Aconchegante Madeira'], ['claro', 'Minimalista Claro'], ['vermelho', 'Vibrante Vermelho'], ['amarelo', 'Tropical Amarelo']].map(([t, n]) => <button type="button" key={t} aria-pressed={(d.marca.tema || 'verde') === t} onClick={() => enviar('tema', { tema: t })}><i data-tema={t} />{n}</button>)}</div>
      {d.marca.capa && <img className="capa" src={urlMarca(d.id, 'capa', d.marca.capa)} alt="Capa actual" />}
      {d.marca.logo && <img className="logo-r" src={urlMarca(d.id, 'logo', d.marca.logo)} alt="Logótipo actual" />}
      <div className="atalhos">{[['logo', 'Escolher logótipo', 320], ['capa', 'Escolher capa', 960]].map(([t, n, m]) => <label className="btn btn-g btn-sm" key={t}>{n}<input type="file" accept="image/*" hidden onChange={escolher(t, m)} /></label>)}</div>
      <label className="fld">Descrição curta<input maxLength={160} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ex.: Os melhores hambúrgueres do bairro" /></label>
      <button type="button" className="btn btn-p" onClick={() => enviar('descricao', { descricao: texto })}>Guardar descrição</button>
    </>}
  </>;
}
