'use client';
import { useEffect, useRef, useState } from 'react';
import Ico from './Ico';
import Builder from './Builder';
import Preview from './preview/Preview';
import { comVisual } from '@/lib/visual';
import Acompanhar from './Acompanhar';
import { Modal } from './ui';
import { fmt } from '@/lib/format';
import { api, fotoUrl, msgErro, urlMarca } from '@/lib/api';
import { BottomSheet, Button, InfoCard, ProductCard, Stepper, Textarea } from './kit';

// Estado guardado no telemóvel por restaurante: número escolhido, carrinho e chave anti-duplicado.
const ls = {
  get: (k, d) => { try { const v = localStorage.getItem(k); const x = v ? JSON.parse(v) : null; return x == null || (Array.isArray(d) && !Array.isArray(x)) ? d : x; } catch { return d; } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const novaChave = () => (globalThis.crypto?.randomUUID?.() || `k${Date.now()}${Math.random().toString(36).slice(2)}`);

export default function Cardapio({ r, numeros, mesaInicial, produtos, demo, loja }) {
  const K = `doi.${r.id}.`;
  const [num, setNum] = useState(null);
  const [cart, setCart] = useState([]);
  const [ultimo, setUltimo] = useState([]);
  const [favs, setFavs] = useState([]);
  useEffect(() => { setFavs(ls.get('doi-favs', [])); }, []);
  const favorito = (id) => setFavs((f) => { const n = f.includes(id) ? f.filter((x) => x !== id) : [...f, id]; ls.set('doi-favs', n); return n; });
  const [obs, setObs] = useState('');
  const [cz, setCz] = useState(null);
  const [view, setView] = useState(null); // null | 'cart' | 'num'
  const [conf, setConf] = useState(null); // número ocupado à espera de confirmação
  const [ped, setPed] = useState([]); // pedidos em curso deste telemóvel, para acompanhar em tempo real
  const [st, setSt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [busca, setBusca] = useState('');
  const [entrou, setEntrou] = useState(false);
  const [cat, setCat] = useState('');
  const [procurar, setProcurar] = useState(false);
  const [aba, setAba] = useState('menu'); // 'menu' | 'pedidos'
  const [enviado, setEnviado] = useState(null);
  const pronto = useRef(false);
  const chave = useRef(null);

  useEffect(() => {
    const n = ls.get(K + 'n', null) || mesaInicial || null;
    setNum(n); if (n) ls.set(K + 'n', n); else setView('num');
    setCart(ls.get(K + 'c', [])); setObs(ls.get(K + 'o', ''));
    setPed(ls.get(K + 'p', []));
    setUltimo(ls.get(K + 'u', []));
    chave.current = ls.get(K + 'k', null) || novaChave(); ls.set(K + 'k', chave.current);
    pronto.current = true;
  }, [K, mesaInicial]);
  useEffect(() => { if (pronto.current) { ls.set(K + 'c', cart); ls.set(K + 'o', obs); } }, [K, cart, obs]);
  useEffect(() => { if (pronto.current) ls.set(K + 'p', ped); }, [K, ped]);

  const total = cart.reduce((s, i) => s + i.preco * i.qty, 0);
  const qtd = cart.reduce((s, i) => s + i.qty, 0);
  const cats = [...new Set(produtos.map((p) => p.cat))];
  const limpo = (t) => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const visiveis = produtos.filter((p) => limpo(`${p.nome} ${p.desc} ${p.cat}`).includes(limpo(busca.trim())));
  useEffect(() => { if (!enviado) return; const t = setTimeout(() => setEnviado(null), 2600); return () => clearTimeout(t); }, [enviado]);
  const add = (i) => {
    setCart((c) => (!i.ings && c.some((x) => x.produtoId === i.produtoId && !x.ings)
      ? c.map((x) => (x.produtoId === i.produtoId && !x.ings ? { ...x, qty: Math.min(10, x.qty + 1) } : x))
      : [...c, { ...i, uid: novaChave() }]));
    setCz(null); setSt(null);
  };
  const mudar = (uid, d) => setCart((c) => c.map((i) => (i.uid === uid ? { ...i, qty: Math.min(10, i.qty + d) } : i)).filter((i) => i.qty > 0));

  function escolher(n, forcar = false) {
    if (!forcar && numeros.ocupados.includes(n) && num !== n) return setConf(n);
    setConf(null); setNum(n); ls.set(K + 'n', n); setView(cart.length ? 'cart' : null);
  }

  // Repete o último pedido com os preços de hoje; esgotados e personalizados ficam de fora.
  function repetir(lista) {
    const ok = lista.map((i) => ({ i, p: produtos.find((p) => p.id === i.produtoId && p.ativo !== false && !p.custom) })).filter((x) => x.p);
    if (!ok.length) return setSt({ erro: 'Esses produtos já não estão disponíveis.' });
    ok.forEach(({ i, p }) => add({ produtoId: p.id, nome: p.nome, preco: p.preco, qty: i.qty }));
  }

  async function enviar() {
    if (busy || !cart.length) return;
    if (!num) return setView('num');
    setBusy(true); setSt(null);
    try {
      if (demo) { setSt({ ok: 'Pedido de demonstração enviado. Cria uma conta para receber pedidos reais.' }); setCart([]); setObs(''); setView(null); return; }
      const itens = cart.map(({ produtoId, qty, ings }) => ({ produtoId, qty, ings }));
      const res = await api('/pedidos', { method: 'POST', body: { restauranteId: r.id, mesa: num, itens, obs, chave: chave.current } });
      if (res.status === 0) return setSt({ erro: 'Sem ligação. Verifica a internet e toca de novo: o pedido não será duplicado.' });
      if (!res.ok) return setSt({ erro: msgErro(res, 'Não foi possível enviar o pedido. Tenta novamente.') });
      const nr = res.data.num ?? res.data.id;
      setEnviado({ nr, num });
      const semMont = itens.filter((i) => !i.ings); setUltimo(semMont); ls.set(K + 'u', semMont);
      setPed((x) => [...x, { id: res.data.id, num: res.data.num ?? null, chave: chave.current, mesa: num, estado: 'recebido' }].slice(-5));
      setCart([]); setObs(''); setView(null); setAba('pedidos');
      chave.current = novaChave(); ls.set(K + 'k', chave.current); // próximo pedido = nova chave
    } catch { setSt({ erro: 'Sem ligação. Verifica a internet e toca de novo: o pedido não será duplicado.' }); }
    finally { setBusy(false); }
  }

  return (
    <div className="app menu" data-tema={r.marca?.tema || 'verde'}>
      <header className="top">{r.marca?.logo ? <img className="marca" src={urlMarca(r.id, 'logo', r.marca.logo)} alt="" style={{ objectFit: 'cover' }} /> : <span className="marca" aria-hidden="true">{r.restaurante.trim().charAt(0).toUpperCase()}</span>}
        <div className="sp"><b>{r.restaurante}</b>{demo && <small>Demonstração</small>}</div>
        {num ? <button className="num-chip" onClick={() => setView('num')} aria-label={`Número ${num}, mudar`}>Nº {num} · mudar</button> : <button className="num-chip" onClick={() => setView('num')}>Escolher número</button>}</header>
      {aba === 'menu' && entrou && <nav className="chips" aria-label="Categorias">{procurar ? <>
        <input className="chips-q" type="search" autoFocus value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Pesquisar no cardápio" aria-label="Pesquisar no cardápio" />
        <button type="button" className="chips-lupa" onClick={() => { setProcurar(false); setBusca(''); }} aria-label="Fechar pesquisa"><Ico n="x" s={20} /></button></> : <>
        {cats.length > 1 && ['', ...cats].map((c) => <button key={c} className={c === cat ? 'on' : ''} aria-pressed={c === cat} onClick={() => { setCat(c); window.scrollTo(0, 0); }}>{c || 'Todos'}</button>)}
        <button type="button" className="chips-lupa" onClick={() => setProcurar(true)} aria-label="Pesquisar"><Ico n="search" s={20} /></button></>}</nav>}
      <main className="wrap pv" id="conteudo" style={{ paddingBottom: 90 }}>
        {aba === 'menu' && !entrou && <section className="entrada">
          <button className="partilhar" aria-label="Partilhar" onClick={() => (navigator.share ? navigator.share({ title: r.restaurante, url: location.href }) : navigator.clipboard?.writeText(location.href))?.catch(() => {})}><Ico n="out" s={18} /></button>
          {r.marca?.capa ? <img className="heroi" src={urlMarca(r.id, 'capa', r.marca.capa)} alt="" /> : <div className="heroi" />}
          {r.marca?.logo ? <img className="selo" src={urlMarca(r.id, 'logo', r.marca.logo)} alt="" /> : <span className="selo">{r.restaurante.trim().charAt(0).toUpperCase()}</span>}
          <h1>{r.restaurante}</h1>
          {r.marca?.descricao && <p>{r.marca.descricao}</p>}
          <p className={`estado${loja?.fechada ? ' off' : ''}`}><Ico n="clock" s={16} />{loja?.fechada ? 'Fechado para pedidos' : 'Aberto para pedidos'}{!loja?.fechada && loja?.tempo ? ` · cerca de ${loja.tempo} min` : ''}</p>
          <Button  onClick={() => setEntrou(true)}>Entrar no Cardápio →</Button>
          <img className="por" src={r.marca?.tema === 'preto' ? '/doi-logo-branco.svg' : '/doi-logo.svg'} alt="Feito com DOI" />
        </section>}
        {loja?.fechada && <InfoCard tone="warn">{loja.fechada} Podes ver o menu, mas não enviar pedidos.</InfoCard>}
        {st?.ok && <InfoCard tone="ok">{st.ok}</InfoCard>}
        {st?.erro && !view && <InfoCard tone="erro">{st.erro}</InfoCard>}
        {!demo && <div hidden={aba !== 'pedidos'}><h2 className="aba-t">Os teus pedidos</h2>
          {loja?.tempo && ped.some((p) => ['recebido', 'preparacao'].includes(p.estado)) && <p>Preparação estimada: cerca de {loja.tempo} min.</p>}
          {ultimo?.length > 0 && <Button variant="outline" size="sm" onClick={() => repetir(ultimo)}>Repetir último pedido</Button>}
          {ped.length > 0 ? <Acompanhar pedidos={ped} setPedidos={setPed} /> : <p className="empty">Ainda não fizeste pedidos.</p>}</div>}
        {aba === 'menu' && entrou && <>{!visiveis.length && <p className="empty">Não encontrámos “{busca}”.</p>}
        {cats.filter((c) => busca.trim() || !cat || c === cat).map((c) => visiveis.some((p) => p.cat === c) && <section key={c} className="cat">{cat === c && !busca.trim() ? (() => { const f = produtos.find((p) => p.cat === c && p.foto); return <div className="cat-hero" style={f ? { backgroundImage: `linear-gradient(rgba(0,0,0,.55), transparent 60%), url(${fotoUrl(f.id, f.foto)})` } : undefined}><button onClick={() => setCat('')} aria-label="Voltar ao menu"><Ico n="back" s={20} /></button><h2>{c}</h2></div>; })() : <h3>{c}</h3>}
          <div className="k-prod-grid">{visiveis.filter((p) => p.cat === c).sort((a, b) => favs.includes(b.id) - favs.includes(a.id)).map((p) => { const li = !p.custom && cart.find((x) => x.produtoId === p.id && !x.ings);
            return <ProductCard key={p.id} nome={p.nome} descricao={p.desc} preco={p.preco} img={p.foto ? fotoUrl(p.id, p.foto) : undefined}
              visual={p.custom && p.ings ? <Preview ings={p.ings} estilo={p.estilo} animado={false} /> : undefined}
              destaque={p.custom ? 'Monta o teu' : p.promo ? 'Promoção' : undefined} fav={favs.includes(p.id)} onFav={() => favorito(p.id)} esgotado={p.ativo === false} personalizavel={!!p.custom}
              qty={li ? li.qty : 0} onQty={li ? (v) => mudar(li.uid, v - li.qty) : undefined}
              onAdd={() => (p.custom ? setCz(p) : add({ produtoId: p.id, nome: p.nome, preco: p.preco, qty: 1 }))} />; })}</div></section>)}</>}
      </main>

      {enviado && <div className="sucesso" role="status" onClick={() => setEnviado(null)}>
        <svg viewBox="0 0 52 52" width="96" height="96" aria-hidden="true"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-15" /></svg>
        <h2>Pedido enviado!</h2>
        <p>O restaurante recebeu o pedido #{enviado.nr}. Número {enviado.num}.</p>
      </div>}

      <Modal aberto={!!cz} onClose={() => setCz(null)} className="builder" label="Montar produto">
        {cz && <Builder key={cz.id} produto={cz} restaurante={r.restaurante} onAdd={add} onClose={() => setCz(null)} />}
      </Modal>

      <BottomSheet aberto={view === 'num'} onClose={() => { setConf(null); setView(null); }} bloquear={!num} titulo="Qual é o teu número?"
        footer={num ? <Button variant="outline" onClick={() => { setConf(null); setView(null); }}>Fechar</Button> : undefined}>
        <p><small>O número da tua mesa ou da tua ficha. A cozinha usa-o para te entregar o pedido.</small></p>
        {conf ? <div className="cf"><p>O número {conf} já tem um pedido em curso. É a tua mesa?</p>
          <div className="row"><Button variant="outline" style={{ flex: 1 }} onClick={() => setConf(null)}>Não</Button><Button style={{ flex: 1 }} onClick={() => escolher(conf, true)}>Sim, é a minha</Button></div></div>
          : <div className="nums">{Array.from({ length: numeros.max }, (_, i) => i + 1).map((n) => <button key={n} className={`${n === num ? 'on ' : ''}${numeros.ocupados.includes(n) ? 'occ' : ''}`} onClick={() => escolher(n)} aria-label={`Número ${n}${numeros.ocupados.includes(n) ? ', com pedido em curso' : ''}`}>{n}</button>)}</div>}
      </BottomSheet>

      <BottomSheet aberto={view === 'cart'} onClose={() => setView(null)} titulo={`O teu pedido · Nº ${num}`}
        footer={<><Button variant="outline" onClick={() => setView(null)}>Continuar a escolher</Button><Button onClick={enviar} loading={busy} disabled={!cart.length || !!loja?.fechada}>Confirmar pedido</Button></>}>
        {cart.map((i) => { const p = i.ings && produtos.find((x) => x.id === i.produtoId); return <div className="cart-it" key={i.uid}>
          {p?.ings && <span className="mini" aria-hidden="true"><Preview ings={comVisual(p.ings).map((g) => ({ ...g, qty: i.ings[g.id] ?? g.qty }))} estilo={p.estilo} animado={false} /></span>}
          <div className="pi"><b>{i.nome}</b>{i.mods?.length > 0 && <small className="mods">{i.mods.join(' · ')}</small>}<small>{fmt(i.preco)}</small></div>
          <Stepper value={i.qty} min={0} max={10} remover size="sm" label={`Quantidade de ${i.nome}`} onChange={(v) => mudar(i.uid, v - i.qty)} /></div>; })}
        {!cart.length && <p>O carrinho está vazio.</p>}
        <Textarea placeholder="Observações (opcional)" maxLength={200} value={obs} onChange={(e) => setObs(e.target.value)} aria-label="Observações" />
        <div className="total"><small>Total</small><b>{fmt(total)}</b></div>
        {st?.erro && <InfoCard tone="erro">{st.erro}</InfoCard>}
      </BottomSheet>

      {!demo && !view && !cz && <nav className="abas" aria-label="Secções">{[['menu', 'book', 'Cardápio'], ['pedidos', 'receipt', 'Pedidos']].map(([k, i, n]) => <button key={k} type="button" aria-current={aba === k ? 'page' : undefined} onClick={() => { setAba(k); window.scrollTo(0, 0); }}><Ico n={i} s={22} />{n}{k === 'pedidos' && ped.length > 0 && <b>{ped.length}</b>}</button>)}</nav>}

      {aba === 'menu' && cart.length > 0 && !view && !cz && <button className="bar" onClick={() => setView(num ? 'cart' : 'num')}><span>Ver pedido ({qtd})</span><span>{fmt(total)}</span></button>}
    </div>
  );
}
