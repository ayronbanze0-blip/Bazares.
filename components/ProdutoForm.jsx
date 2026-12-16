'use client';
import { useState } from 'react';
import Ico from './Ico';
import { api, apiUpload, fotoUrl, msgErro } from '@/lib/api';
import { comprimir } from '@/lib/imagem';
import { VISUAIS } from '@/lib/visual';
import Preview from './preview/Preview';

const VAZIO = { nome: '', v: '', preco: 10, qty: 0, min: 0, max: 1 };
const CAMPOS = [['preco', 'Preço (MT)'], ['qty', 'Já incluído'], ['min', 'Mínimo'], ['max', 'Máximo']];

// Cria ou edita um produto. «Personalizável» deixa o cliente escolher ingredientes; o preço base é a soma do que vem incluído.
// onSave(corpo, id|null) devolve { id } ou { erro }; onFim() fecha e recarrega.
export default function ProdutoForm({ cats, inicial, onSave, onFim, onClose, maxIngs }) {
  const edit = !!inicial;
  const [f, setF] = useState({ nome: inicial?.nome || '', cat: inicial?.cat ?? cats[0] ?? '', preco: inicial?.preco ?? '', descr: inicial?.descr || '', custom: !!inicial?.custom });
  const [ings, setIngs] = useState(inicial?.custom && inicial.ings ? inicial.ings.map(({ id, nome, v, preco, qty, min, max }) => ({ id, nome, v, preco, qty, min, max })) : [{ ...VAZIO, qty: 1 }]);
  const [foto, setFoto] = useState(inicial?.foto ? fotoUrl(inicial.id, inicial.foto) : null);
  const [blob, setBlob] = useState(null);
  const [erro, setErro] = useState('');
  const [busy, setBusy] = useState(false);
  const setI = (k, key, v) => setIngs(ings.map((i, x) => (x === k ? { ...i, [key]: v } : i)));

  async function escolherFoto(e) {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    setErro('');
    try {
      const b = await comprimir(file);
      if (edit) { const r = await apiUpload(`/painel/produtos/${inicial.id}/foto`, b); if (!r.ok) return setErro(msgErro(r, 'Não foi possível enviar a foto.')); }
      setBlob(b); setFoto(URL.createObjectURL(b));
    } catch { setErro('Não foi possível ler a imagem.'); }
  }
  async function tirarFoto() {
    if (edit && foto) { const r = await api(`/painel/produtos/${inicial.id}/foto`, { method: 'DELETE' }); if (!r.ok) return setErro(msgErro(r)); }
    setBlob(null); setFoto(null);
  }
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErro('');
    const r = await onSave({ ...f, preco: Number(f.preco), ings: f.custom ? ings : undefined }, edit ? inicial.id : null);
    if (r.erro) { setBusy(false); return setErro(r.erro); }
    if (!edit && blob) await apiUpload(`/painel/produtos/${r.id}/foto`, blob);
    setBusy(false); onFim();
  }
  return (
    <form className="pf" onSubmit={submit}>
      <h3>{edit ? 'Editar produto' : 'Novo produto'}</h3>
      <div className="fotoed">
        {foto ? <img className="thumb" src={foto} alt="Foto do produto" width="76" height="76" /> : <span className="thumb vazio" aria-hidden="true"><Ico n="image" s={26} /></span>}
        <div className="row">
          <label className="btn btn-g btn-sm">{foto ? 'Trocar foto' : 'Adicionar foto'}<input type="file" accept="image/*" hidden onChange={escolherFoto} /></label>
          {foto && <button type="button" className="btn btn-g btn-sm" onClick={tirarFoto}>Remover</button>}
        </div>
      </div>
      <label className="fld">Nome<input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} required maxLength={60} /></label>
      <label className="fld">Categoria<input list="cats" value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })} required maxLength={40} /><datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></label>
      <label className="fld">Descrição<input value={f.descr} onChange={(e) => setF({ ...f, descr: e.target.value })} maxLength={120} /></label>
      {!edit && <label className="chk"><input type="checkbox" checked={f.custom} onChange={(e) => setF({ ...f, custom: e.target.checked })} />Personalizável (o cliente escolhe ingredientes)</label>}
      {!f.custom && <label className="fld">Preço (MT)<input type="number" min="0" step="5" inputMode="numeric" value={f.preco} onChange={(e) => setF({ ...f, preco: e.target.value })} required /></label>}
      {f.custom && <>
        <p><small>Mínimo 1 torna o ingrediente obrigatório. «Já incluído» 0 torna-o um extra.</small></p>
        {ings.some((g) => g.nome.trim()) && <div className="mini" style={{ width: '100%', height: 190, borderRadius: 16 }} aria-label="Pré-visualização do prato"><Preview ings={ings.filter((g) => g.nome.trim()).map((g, k) => ({ ...g, id: g.id || 'n' + k, qty: Number(g.qty) || 0, max: Math.max(1, Number(g.max) || 1) }))} /></div>}
        {ings.map((g, k) => (
          <div className="card pf" key={g.id || k}>
            <div className="row"><input placeholder="Nome do ingrediente" value={g.nome} onChange={(e) => setI(k, 'nome', e.target.value)} aria-label="Nome do ingrediente" required />
              <button type="button" className="btn btn-g btn-sm" aria-label="Remover ingrediente" disabled={ings.length < 2} onClick={() => setIngs(ings.filter((_, x) => x !== k))}><Ico n="minus" s={18} /></button></div>
            <label className="fld">Desenho no prato<select value={g.v || ''} onChange={(e) => setI(k, 'v', e.target.value)}><option value="">Automático (pelo nome)</option>{VISUAIS.map(([id, t]) => <option key={id} value={id}>{t}</option>)}</select></label>
            <div className="g2">{CAMPOS.map(([c, t]) => <label className="fld" key={c}>{t}<input type="number" min="0" inputMode="numeric" value={g[c]} onChange={(e) => setI(k, c, e.target.value)} /></label>)}</div>
          </div>))}
        {ings.length < Math.min(20, maxIngs ?? 20) && <button type="button" className="btn btn-g btn-sm" onClick={() => setIngs([...ings, { ...VAZIO }])}><Ico n="plus" s={18} />Ingrediente</button>}
      </>}
      {erro && <p className="msg" role="alert">{erro}</p>}
      <div className="row"><button type="button" className="btn btn-g" style={{ flex: 1 }} onClick={onClose}>Cancelar</button><button className="btn btn-p" style={{ flex: 2 }} disabled={busy}>{busy ? 'A guardar…' : 'Guardar produto'}</button></div>
    </form>
  );
}
