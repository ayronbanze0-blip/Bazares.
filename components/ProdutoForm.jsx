'use client';
import { useEffect, useState } from 'react';
import Ico from './Ico';
import { api, apiUpload, fotoUrl, msgErro } from '@/lib/api';
import { prepararImagem } from '@/lib/imagem';
import { VISUAIS } from '@/lib/visual';
import Preview from './preview/Preview';
import { Button, Card, Checkbox, FileButton, InfoCard, Input, Selector } from './kit';

const VAZIO = { nome: '', v: '', preco: 10, qty: 0, min: 0, max: 1 };
const CAMPOS = [['preco', 'Preço (MT)'], ['qty', 'Já incluído'], ['min', 'Mínimo'], ['max', 'Máximo']];

// Cria ou edita um produto. «Personalizável» deixa o cliente escolher ingredientes; o preço base é a soma do que vem incluído.
// onSave(corpo, id|null) devolve { id } ou { erro }; onFim() fecha e recarrega.
const CATEGORIAS = ['Hambúrgueres', 'Pizzas', 'Frango', 'Grelhados', 'Peixe e mariscos', 'Pratos do dia', 'Refeições', 'Combos', 'Sandes e pregos', 'Shawarma', 'Massas', 'Saladas', 'Sopas', 'Entradas', 'Petiscos', 'Acompanhamentos', 'Sobremesas', 'Gelados', 'Pastelaria', 'Pequeno-almoço', 'Bebidas', 'Sumos naturais', 'Café e chá', 'Cervejas', 'Vinhos', 'Cocktails', 'Menu infantil'];

export default function ProdutoForm({ cats, inicial, onSave, onFim, onClose, onFoto, maxIngs }) {
  const [id, setId] = useState(inicial?.id || null); // passa a ter valor assim que o produto é criado (permite repetir só a foto)
  const edit = !!id;
  const [f, setF] = useState({ nome: inicial?.nome || '', cat: inicial?.cat ?? cats[0] ?? '', preco: inicial?.preco ?? '', descr: inicial?.descr || '', custom: !!inicial?.custom });
  const [outra, setOutra] = useState(false);
  useEffect(() => { if (!f.cat && !outra) setF((x) => ({ ...x, cat: CATEGORIAS[0] })); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [ings, setIngs] = useState(inicial?.custom && inicial.ings ? inicial.ings.map(({ id, nome, v, preco, qty, min, max }) => ({ id, nome, v, preco, qty, min, max })) : [{ ...VAZIO, qty: 1 }]);
  const [foto, setFoto] = useState(inicial?.foto ? fotoUrl(inicial.id, inicial.foto) : null);
  const [blob, setBlob] = useState(null); // foto à espera de ser enviada (produto ainda por criar, ou envio que falhou)
  const [erro, setErro] = useState('');
  const [stock, setStock] = useState(inicial?.stock ?? '');
  const [nota, setNota] = useState('');
  const [promo, setPromo] = useState(inicial?.precoPromo ?? '');
  async function guardarExtras() {
    const num = (v) => (v === '' ? null : Number(v));
    const r = await api('/painel', { method: 'PATCH', body: { kind: 'produto', id, stock: num(stock), ...(f.custom ? {} : { precoPromo: num(promo) }) } });
    if (!r.ok) return setNota(msgErro(r));
    setNota('Stock e promoção guardados.'); onFoto?.();
  }
  const [busy, setBusy] = useState(false);
  const [envio, setEnvio] = useState(false);
  const setI = (k, key, v) => setIngs(ings.map((i, x) => (x === k ? { ...i, [key]: v } : i)));

  async function escolherFoto(e) {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    setErro(''); setEnvio(true);
    try {
      const b = await prepararImagem(file, { max: 720, maxKb: 250 });
      if (edit) { // produto já existe: envia logo e atualiza a lista, sem esperar pelo «Guardar»
        const r = await apiUpload(`/painel/produtos/${id}/foto`, b);
        if (!r.ok) { setErro(msgErro(r, 'Não foi possível enviar a foto.')); return; }
        setBlob(null); onFoto?.();
      } else setBlob(b);
      setFoto(URL.createObjectURL(b));
    } catch (x) { setErro(x?.message || 'Não foi possível ler a imagem.'); }
    finally { setEnvio(false); }
  }
  async function tirarFoto() {
    setErro('');
    if (edit && foto && !blob) { const r = await api(`/painel/produtos/${id}/foto`, { method: 'DELETE' }); if (!r.ok) return setErro(msgErro(r)); onFoto?.(); }
    setBlob(null); setFoto(null);
  }
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErro('');
    const r = await onSave({ ...f, preco: Number(f.preco), ings: f.custom ? ings : undefined }, id);
    if (r.erro) { setBusy(false); return setErro(r.erro); }
    if (!id) setId(r.id); // o produto já existe: se a foto falhar, «Guardar» de novo só repete a foto
    if (blob) {
      const u = await apiUpload(`/painel/produtos/${r.id}/foto`, blob);
      if (!u.ok) { setBusy(false); onFoto?.(); return setErro(`O produto foi guardado, mas a foto não seguiu: ${msgErro(u, 'tenta de novo.')} Toca em «Guardar produto» para repetir.`); }
      setBlob(null);
    }
    setBusy(false); onFim();
  }
  return (
    <form className="pf" onSubmit={submit}>
      <header className="pf-h"><h3>{edit ? 'Editar produto' : 'Novo produto'}</h3><button type="button" className="ib-btn" onClick={onClose} aria-label="Fechar"><Ico n="x" s={20} /></button></header>
      <div className="fotoed">
        {foto ? <img className="thumb" src={foto} alt="Foto do produto" width="76" height="76" /> : <span className="thumb vazio" aria-hidden="true"><Ico n="image" s={26} /></span>}
        <div className="row">
          <FileButton size="sm" busy={envio} onChange={escolherFoto}>{envio ? 'A enviar…' : foto ? 'Trocar foto' : 'Adicionar foto'}</FileButton>
          {foto && <Button variant="outline" size="sm" type="button"  onClick={tirarFoto}>Remover</Button>}
        </div>
      </div>
      <Input label="Nome" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} required maxLength={60} />
      <><Selector label="Categoria" value={outra ? '+' : f.cat} onChange={(e) => { const v = e.target.value; setOutra(v === '+'); setF({ ...f, cat: v === '+' ? '' : v }); }}>
        {[...new Set([...cats, f.cat, ...CATEGORIAS].filter((c) => c && !(outra && c === f.cat)))].map((c) => <option key={c} value={c}>{c}</option>)}<option value="+">Outra (escrever o nome)</option></Selector>
      {outra && <Input label="Nome da categoria" value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })} required maxLength={40} />}</>
      <Input label="Descrição" value={f.descr} onChange={(e) => setF({ ...f, descr: e.target.value })} maxLength={120} />
      {!edit && <Checkbox checked={f.custom} onChange={(e) => setF({ ...f, custom: e.target.checked })}>Personalizável (o cliente escolhe ingredientes)</Checkbox>}
      {inicial?.id && <><Input label="Stock (vazio = sem controlo)" type="number" min="0" step="1" inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} />
        </>}
      {inicial?.id && !f.custom && <><Input label="Preço em promoção (vazio = sem promoção)" type="number" min="0" step="1" inputMode="numeric" value={promo} onChange={(e) => setPromo(e.target.value)} />
        </>}
      {inicial?.id && <><Button variant="outline" onClick={guardarExtras}>{f.custom ? 'Guardar stock' : 'Guardar stock e promoção'}</Button>{nota && <small role="status">{nota}</small>}</>}
      {!f.custom && <Input label="Preço (MT)" type="number" min="0" step="5" inputMode="numeric" value={f.preco} onChange={(e) => setF({ ...f, preco: e.target.value })} required />}
      {f.custom && <>
        <p><small>Mínimo 1 torna o ingrediente obrigatório. «Já incluído» 0 torna-o um extra.</small></p>
        {ings.some((g) => g.nome.trim()) && <div className="mini" style={{ width: '100%', height: 190, borderRadius: 16 }} aria-label="Pré-visualização do prato"><Preview ings={ings.filter((g) => g.nome.trim()).map((g, k) => ({ ...g, id: g.id || 'n' + k, qty: Number(g.qty) || 0, max: Math.max(1, Number(g.max) || 1) }))} /></div>}
        {ings.map((g, k) => (
          <Card  className="pf" key={g.id || k}>
            <div className="row"><Input placeholder="Nome do ingrediente" value={g.nome} onChange={(e) => setI(k, 'nome', e.target.value)} aria-label="Nome do ingrediente" required />
              <Button variant="outline" size="sm" type="button"  aria-label="Remover ingrediente" disabled={ings.length < 2} onClick={() => setIngs(ings.filter((_, x) => x !== k))}><Ico n="minus" s={18} /></Button></div>
            <Selector label="Desenho no prato" value={g.v || ''} onChange={(e) => setI(k, 'v', e.target.value)}><option value="">Automático (pelo nome)</option>{VISUAIS.map(([id, t]) => <option key={id} value={id}>{t}</option>)}</Selector>
            <div className="g2">{CAMPOS.map(([c, t]) => <Input key={c} label={t} type="number" min="0" inputMode="numeric" value={g[c]} onChange={(e) => setI(k, c, e.target.value)} />)}</div>
          </Card>))}
        {ings.length < Math.min(20, maxIngs ?? 20) && <Button variant="outline" size="sm" type="button"  onClick={() => setIngs([...ings, { ...VAZIO }])}><Ico n="plus" s={18} />Ingrediente</Button>}
      </>}
      {erro && <InfoCard tone="erro">{erro}</InfoCard>}
      <div className="row"><Button variant="outline" type="button"  style={{ flex: 1 }} onClick={onClose}>Cancelar</Button><Button type="submit"  style={{ flex: 2 }} disabled={busy || envio}>{busy ? 'A guardar…' : 'Guardar produto'}</Button></div>
    </form>
  );
}
