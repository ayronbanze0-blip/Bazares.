'use client';
import { useState } from 'react';
import Ico from './Ico';

const VAZIO = { nome: '', preco: 10, qty: 0, min: 0, max: 1 };
const CAMPOS = [['preco', 'Preço (MT)'], ['qty', 'Já incluído'], ['min', 'Mínimo'], ['max', 'Máximo']];

// Cria um produto. «Personalizável» deixa o cliente escolher ingredientes; o preço base é a soma do que vem incluído.
export default function ProdutoForm({ cats, onSave, onClose, maxIngs }) {
  const [f, setF] = useState({ nome: '', cat: cats[0] || '', preco: '', descr: '', custom: false });
  const [ings, setIngs] = useState([{ ...VAZIO, qty: 1 }]);
  const [erro, setErro] = useState('');
  const [busy, setBusy] = useState(false);
  const setI = (k, key, v) => setIngs(ings.map((i, x) => (x === k ? { ...i, [key]: v } : i)));

  async function submit(e) {
    e.preventDefault(); setBusy(true); setErro('');
    const r = await onSave({ ...f, preco: Number(f.preco), ings: f.custom ? ings : undefined });
    setBusy(false); if (r) setErro(r);
  }
  return (
    <form className="card pf" onSubmit={submit}>
      <h3>Novo produto</h3>
      <label className="fld">Nome<input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} required maxLength={60} /></label>
      <label className="fld">Categoria<input list="cats" value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })} required maxLength={40} /><datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></label>
      <label className="fld">Descrição<input value={f.descr} onChange={(e) => setF({ ...f, descr: e.target.value })} maxLength={120} /></label>
      <label className="chk"><input type="checkbox" checked={f.custom} onChange={(e) => setF({ ...f, custom: e.target.checked })} />Personalizável (o cliente escolhe ingredientes)</label>
      {!f.custom && <label className="fld">Preço (MT)<input type="number" min="0" step="5" inputMode="numeric" value={f.preco} onChange={(e) => setF({ ...f, preco: e.target.value })} required /></label>}
      {f.custom && <>
        <p><small>Mínimo 1 torna o ingrediente obrigatório. «Já incluído» 0 torna-o um extra.</small></p>
        {ings.map((g, k) => (
          <div className="card pf" key={k}>
            <div className="row"><input placeholder="Nome do ingrediente" value={g.nome} onChange={(e) => setI(k, 'nome', e.target.value)} aria-label="Nome do ingrediente" />
              <button type="button" className="btn btn-g btn-sm" aria-label="Remover ingrediente" onClick={() => setIngs(ings.filter((_, x) => x !== k))}><Ico n="minus" s={18} /></button></div>
            <div className="g2">{CAMPOS.map(([c, t]) => <label className="fld" key={c}>{t}<input type="number" min="0" inputMode="numeric" value={g[c]} onChange={(e) => setI(k, c, e.target.value)} /></label>)}</div>
          </div>))}
        {ings.length < Math.min(20, maxIngs ?? 20) && <button type="button" className="btn btn-g btn-sm" onClick={() => setIngs([...ings, { ...VAZIO }])}><Ico n="plus" s={18} />Ingrediente</button>}
      </>}
      {erro && <p className="msg" role="alert">{erro}</p>}
      <div className="row"><button type="button" className="btn btn-g" style={{ flex: 1 }} onClick={onClose}>Cancelar</button><button className="btn btn-p" style={{ flex: 2 }} disabled={busy}>{busy ? 'A guardar…' : 'Guardar produto'}</button></div>
    </form>
  );
}
