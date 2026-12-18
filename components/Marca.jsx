'use client';
import { useEffect, useState } from 'react';
import { api, apiUpload, msgErro, urlMarca } from '@/lib/api';
import { prepararImagem } from '@/lib/imagem';

const TEMAS = [['verde', 'Clássico DOI'], ['preto', 'Elegante Preto'], ['madeira', 'Aconchegante Madeira'], ['claro', 'Minimalista Claro'], ['vermelho', 'Vibrante Vermelho'], ['amarelo', 'Tropical Amarelo']];
// tipo → [rótulo, lado máximo em px, tamanho máximo em kb]
const IMAGENS = { logo: ['logótipo', 320, 120], capa: ['capa', 960, 250] };

// Logótipo e capa estão em todos os planos. Tema e descrição só nos planos com `marca` (Pro e Anual).
export default function Marca({ avisar, onMudou, nome = '' }) {
  const [d, setD] = useState(null);
  const [texto, setTexto] = useState('');
  const [ocupado, setOcupado] = useState('');
  useEffect(() => { api('/painel/marca').then((r) => { if (r.ok) { setD(r.data); setTexto(r.data.marca.descricao || ''); } else avisar(msgErro(r, 'Não foi possível carregar a identidade do cardápio.')); }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const guardou = (marca, msg) => { setD((x) => ({ ...x, marca })); avisar(msg, true); onMudou?.(); };

  async function definir(tipo, body) {
    setOcupado(tipo);
    const r = await api(`/painel/marca/${tipo}`, { method: 'PUT', body });
    setOcupado('');
    if (r.ok) guardou(r.data.marca, 'Cardápio atualizado.'); else avisar(msgErro(r));
  }
  async function enviar(tipo, file) {
    const [nome, max, kb] = IMAGENS[tipo];
    setOcupado(tipo);
    try {
      const blob = await prepararImagem(file, { max, maxKb: kb });
      const r = await apiUpload(`/painel/marca/${tipo}`, blob);
      if (r.ok) guardou(r.data.marca, tipo === 'logo' ? 'Logótipo guardado.' : 'Capa guardada.');
      else avisar(msgErro(r, `Não foi possível enviar o ${nome}.`));
    } catch (x) { avisar(x?.message || 'Não foi possível ler a imagem.'); }
    finally { setOcupado(''); }
  }
  async function tirar(tipo) {
    setOcupado(tipo);
    const r = await api(`/painel/marca/${tipo}`, { method: 'DELETE' });
    setOcupado('');
    if (r.ok) guardou(r.data.marca, 'Imagem removida.'); else avisar(msgErro(r));
  }
  const escolher = (tipo) => (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) enviar(tipo, f); };

  if (!d) return null;
  const { marca } = d;
  return <>
    <h3>A cara do teu cardápio</h3>
    <div className="marca-v">
      {marca.capa ? <img className="capa" src={urlMarca(d.id, 'capa', marca.capa)} alt="Capa atual" /> : <div className="capa" />}
      <div className="id">
        {marca.logo ? <img className="logo-r" src={urlMarca(d.id, 'logo', marca.logo)} alt="Logótipo atual" /> : <span className="logo-r ini" aria-hidden="true">{(nome || '?').trim().charAt(0).toUpperCase()}</span>}
        <b>{nome}</b>
      </div>
    </div>
    <div className="marca-ac">
      {Object.entries(IMAGENS).map(([t, [rot]]) => <div key={t}>
        <span>{t === 'logo' ? 'Logótipo' : 'Capa'}</span>
        <label className="btn btn-g btn-sm" aria-busy={ocupado === t}>
          {ocupado === t ? 'A enviar…' : marca[t] ? 'Trocar' : 'Escolher'}
          <input type="file" accept="image/*" hidden disabled={!!ocupado} onChange={escolher(t)} />
        </label>
        {marca[t] && <button type="button" className="btn btn-g btn-sm" disabled={!!ocupado} onClick={() => tirar(t)} aria-label={`Remover ${rot}`}>Remover</button>}
      </div>)}
    </div>
    <small>O logótipo aparece no topo do cardápio e a capa na página de entrada.</small>
    {!d.pode ? <p>Tema de cores e descrição curta estão disponíveis nos planos Pro e Anual.</p> : <>
      <div className="temas" role="group" aria-label="Tema do cardápio">{TEMAS.map(([t, n]) => <button type="button" key={t} aria-pressed={(marca.tema || 'verde') === t} onClick={() => definir('tema', { tema: t })}><i data-tema={t} />{n}</button>)}</div>
      <label className="fld">Descrição curta<input maxLength={160} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ex.: Os melhores hambúrgueres do bairro" /></label>
      <button type="button" className="btn btn-p" disabled={!!ocupado} onClick={() => definir('descricao', { descricao: texto })}>Guardar descrição</button>
    </>}
  </>;
}
