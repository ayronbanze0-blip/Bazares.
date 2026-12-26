'use client';
import Link from 'next/link';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import Inicio from './Inicio';
import Quadro from './Quadro';
import Ico, { Logo } from './Ico';
import ProdutoForm from './ProdutoForm';
import Equipa from './Equipa';
import Combos from './Combos';
import Mesas from './Mesas';
import TempoPreparo from './TempoPreparo';
import Estatisticas from './Estatisticas';
import Restaurante from './Restaurante';
import { Carregando, Modal, useConfirm, useToast } from './ui';
import { Linha } from './Pedido';
import { api, fotoUrl, logout, msgErro, urlMarca } from '@/lib/api';
import { fmt, ativo } from '@/lib/format';
import { useHistorico } from '@/lib/useHistorico';
import { usePedidos } from '@/lib/usePedidos';
import { ATRASO, EST, NEXT, minutos as min, numPedido, talao } from '@/lib/pedidos';
import { BentoGrid, Button, Card, Dialog, InfoCard, Input, MetricCard, NavBar, SearchBar, Selector, Toggle } from './kit';

const TABS = [['inicio', 'Início', 'store'], ['pedidos', 'Pedidos', 'receipt'], ['menu', 'Menu', 'book'], ['stats', 'Estatísticas', 'chart'], ['restaurante', 'Perfil', 'sliders']];

export default function Painel({ user }) {
  const { db, erro, ligado, aviso, load, patch } = usePedidos(true);
  const [pedir, confirmar] = useConfirm();
  const [avisar, toast] = useToast();
  const [tab, setTab] = useState('inicio');
  const [sub, setSub] = useState(''); // secção de Definições a abrir («restaurante:rest»)
  const [origin, setOrigin] = useState('');
  const [form, setForm] = useState(null); // null | {} (novo) | produto (editar)
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('');
  const [rev, setRev] = useState(0);
  const ir = (x) => { const [t, s = ''] = x.split(':'); setSub(s); setTab(t); };
  const [hist, setHist] = useState({ q: '', pedidos: [], total: 0, p: 0, aberto: false });

  useEffect(() => { setOrigin(location.origin); }, []);
  const carregarHist = useCallback(async (q, p) => {
    const r = await api(`/painel?historico=1&q=${encodeURIComponent(q)}&p=${p}`);
    if (r.ok) setHist((h) => ({ ...h, q, p, total: r.data.total, pedidos: p ? [...h.pedidos, ...r.data.pedidos] : r.data.pedidos }));
  }, []);
  useEffect(() => { if (hist.aberto && tab === 'pedidos') { const t = setTimeout(() => carregarHist(hist.q, 0), 300); return () => clearTimeout(t); } }, [hist.aberto, hist.q, tab, carregarHist]);

  const hi = useHistorico(avisar);
  const [ocultos, setOcultos] = useState([]); // produtos apagados à espera de confirmação (10 s)
  const espera = useRef(new Map());
  const patchRef = useRef(patch); patchRef.current = patch;
  useEffect(() => {
    const fila = espera.current;
    const despachar = () => { fila.forEach((x, id) => { clearTimeout(x); patchRef.current({ kind: 'apagar', id }); }); fila.clear(); };
    window.addEventListener('pagehide', despachar);
    return () => { window.removeEventListener('pagehide', despachar); despachar(); };
  }, []);
  useEffect(() => {
    const tecla = (e) => {
      const k = e.key.toLowerCase();
      if (!(e.ctrlKey || e.metaKey) || (k !== 'z' && k !== 'y') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector('[role="dialog"], dialog[open]')) return;
      e.preventDefault();
      if (k === 'y' || e.shiftKey) hi.refazer(); else hi.anular();
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  if (!db) return <Carregando erro={erro} />;

  // Todas as ações passam por aqui: se o servidor recusar (limite do plano, estado inválido…), o dono vê o motivo.
  const registar = (nome, antes, depois) => hi.juntar({ nome, anular: async () => (await patch(antes)).ok, refazer: async () => (await patch(depois)).ok });
  // O inverso de cada alteração, calculado antes de a enviar.
  const inverso = (b) => {
    const p = db.produtos.find((x) => x.id === b.id), c = db.config;
    if (b.kind === 'produto' && p) return 'preco' in b ? [`preço de ${p.nome}`, { ...b, preco: p.preco }] : [`disponibilidade de ${p.nome}`, { ...b, ativo: p.ativo }];
    if (b.kind === 'loja') return 'pausado' in b ? ['pausa de pedidos', { kind: 'loja', pausado: !!c.pausado }] : ['horário', { kind: 'loja', horaAbre: c.horario[0], horaFecha: c.horario[1] }];
    if (b.kind === 'config') return ['números dos clientes', { kind: 'config', maxNumeros: c.maxNumeros }];
    return null;
  };
  const acao = async (body) => { const inv = inverso(body); const r = await patch(body); if (r.ok && inv) registar(inv[0], inv[1], body); if (!r.ok) { avisar(msgErro(r)); setRev((x) => x + 1); } else avisar(body.kind === 'pedido' ? (body.estado === 'cancelado' ? 'Pedido cancelado.' : 'Pedido atualizado.') : body.kind === 'apagar' ? 'Produto apagado.' : 'Alterações guardadas.', true); return r; };
  const cancelar = async (p) => { if (await pedir({ titulo: `Cancelar o pedido #${numPedido(p)}?`, texto: `Nº ${p.mesa} · o cliente é avisado e o pedido deixa de contar para o limite diário.`, ok: 'Cancelar pedido', nao: 'Manter', perigo: true })) acao({ kind: 'pedido', id: p.id, estado: 'cancelado' }); };
  const apagar = (p) => {
    const e = { nome: `apagar ${p.nome}` };
    const agendar = () => {
      setOcultos((o) => [...o, p.id]);
      espera.current.set(p.id, setTimeout(async () => {
        espera.current.delete(p.id); hi.retirar(e);
        const r = await patchRef.current({ kind: 'apagar', id: p.id });
        if (!r.ok) avisar(msgErro(r));
        setOcultos((o) => o.filter((x) => x !== p.id));
      }, 10000));
      return true;
    };
    e.refazer = async () => agendar();
    e.anular = async () => {
      if (!espera.current.has(p.id)) return false;
      clearTimeout(espera.current.get(p.id)); espera.current.delete(p.id);
      setOcultos((o) => o.filter((x) => x !== p.id));
      return true;
    };
    agendar(); hi.juntar(e);
    avisar(`${p.nome} apagado. Tens 10 segundos para anular.`, true);
  };

  const guardar = async (b, id) => {
    const { custom, ...resto } = b;
    const r = id
      ? await api('/painel', { method: 'PATCH', body: { kind: 'editar', id, nome: b.nome, cat: b.cat, descr: b.descr, ...(custom ? { ings: b.ings } : { preco: b.preco }) } })
      : await api('/painel/produtos', { method: 'POST', body: { ...resto, custom } });
    const p = r.ok && id && db.produtos.find((x) => x.id === id);
    if (p) {
      const corpo = (x) => ({ kind: 'editar', id, nome: x.nome, cat: x.cat, descr: x.descr ?? '', ...(p.custom ? { ings: x.ings } : { preco: Number(x.preco) }) });
      registar(`edição de ${p.nome}`, corpo(p), corpo(b));
    }
    return r.ok ? { id: id || r.data.id } : { erro: msgErro(r, 'Não foi possível guardar.') };
  };

  const inicio = new Date(db.config.inicioHoje); // «hoje» = o do servidor, no fuso do restaurante
  const h = db.pedidos.filter((p) => new Date(p.createdAt) >= inicio && p.estado !== 'cancelado');
  const vendas = h.reduce((s, p) => s + p.total, 0);
  const pend = db.pedidos.filter(ativo);
  const cats = [...new Set(db.produtos.map((p) => p.cat))];
  const semAcento = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const visiveis = db.produtos.filter((p) => !ocultos.includes(p.id) && (!filtro || !cats.includes(filtro) || p.cat === filtro) && semAcento(p.nome).includes(semAcento(busca.trim())));
  const imprimir = (p) => { if (!talao(p, user.restaurante)) avisar('Permite janelas pop-up para imprimir o talão.'); };
  const cheio = db.plano.uso.produtos.pct >= 100;

  return (
    <div className="app has-dock painel">
      {confirmar}{toast}
      <div className="top noprint">{db.config.logo ? <img className="selo-p" src={urlMarca(user.id, 'logo', db.config.logo)} alt={user.restaurante} style={{ objectFit: 'cover' }} /> : <img className="selo-p" src="/doi-selo.svg" alt="DOI" />}<b className="sp">{user.restaurante}</b><button className="ib-btn" onClick={hi.anular} disabled={!hi.podeAnular} aria-label="Anular" title="Anular (Ctrl+Z)"><Ico n="undo" s={18} /></button><button className="ib-btn" onClick={hi.refazer} disabled={!hi.podeRefazer} aria-label="Refazer" title="Refazer (Ctrl+Shift+Z)"><Ico n="redo" s={18} /></button><button className="ib-btn sino" onClick={() => ir('pedidos')} aria-label="Ver pedidos"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20h4" /></svg>{db.pedidos.some((p) => ['recebido', 'novo'].includes(p.estado)) && <i>{db.pedidos.filter((p) => ['recebido', 'novo'].includes(p.estado)).length}</i>}</button><span className={`live${ligado ? ' on' : ''}`} title={ligado ? 'Pedidos em tempo real' : 'A atualizar de 8 em 8 segundos'}>{ligado ? 'Ao vivo' : 'A reconectar'}</span><button className="ib-btn" onClick={logout} aria-label="Sair" title="Sair"><Ico n="out" s={18} /></button></div>
      <NavBar className="k-dock noprint" label="Painel" value={tab} onChange={ir} items={TABS.map(([k, n, i]) => ({ id: k, label: n, icon: i, badge: k === 'pedidos' ? pend.length : 0 }))} />
      <main className="wrap pv wide" id="conteudo">
        {erro && <InfoCard tone="erro">{erro}</InfoCard>}
        {db.plano.expirado && <InfoCard tone="erro">A subscrição expirou: a loja não aceita novos pedidos. Renova para reativar (Perfil › Plano).</InfoCard>}
        {aviso && <InfoCard tone="ok">{aviso}</InfoCard>}

        {tab === 'pedidos' && <>
          <BentoGrid>{[['Pedidos hoje', h.length, 'receipt'], ['Vendas do dia', fmt(vendas), 'chart'], ['Pendentes', pend.length, 'clock'], ['Ticket médio', fmt(h.length ? Math.round(vendas / h.length) : 0), 'trend']].map(([k, v, i], n) => <MetricCard key={k} label={k} valor={v} icon={i} tone={n === 1 ? 'dark' : 'default'} />)}</BentoGrid>
          <div className="ord"><h2>Em curso</h2><Button variant="outline" size="sm"  href="/cozinha">Abrir cozinha</Button></div>
          <Quadro pedidos={pend} cartao={(p) => (
            <Linha p={p} key={p.id}>
              {min(p) >= ATRASO && <span className="badge late">Atrasado · {min(p)} min</span>}
              <span className="badge">{EST[p.estado]}</span>
              <Button size="sm"  onClick={() => acao({ kind: 'pedido', id: p.id, de: p.estado })}>{NEXT[p.estado]}</Button>
              <Button variant="outline" size="sm"  onClick={() => cancelar(p)}>Cancelar</Button>
              <Button variant="outline" size="sm"  onClick={() => imprimir(p)}>Talão</Button>
            </Linha>)} />

          <details className="k-card k-card--default k-card--p-md" open={hist.aberto} onToggle={(e) => { const aberto = e.currentTarget.open; if (aberto !== hist.aberto) setHist((x) => ({ ...x, aberto })); }}><summary><b>Histórico de pedidos</b>{db.plano.historicoDias ? <small> · últimos {db.plano.historicoDias} dias</small> : null}</summary>
            <SearchBar className="k-gap" placeholder="Pesquisar por nº do pedido ou número do cliente" label="Pesquisar pedidos" inputMode="numeric" value={hist.q} onChange={(v) => setHist((x) => ({ ...x, q: v }))} />
            {hist.pedidos.map((p) => <Linha p={p} key={p.id}><span className={`badge${p.estado === 'cancelado' ? ' late' : ' livre'}`}>{EST[p.estado]}</span></Linha>)}
            {!hist.pedidos.length && <p className="empty">Sem resultados.</p>}
            {hist.pedidos.length < hist.total && <Button variant="outline" size="sm"  onClick={() => carregarHist(hist.q, hist.p + 1)}>Carregar mais</Button>}
          </details>
        </>}

        {tab === 'menu' && <>
          <div className="ord"><h2>Menu</h2>{cheio && <small>Limite de produtos ativos do plano atingido.</small>}<Button size="sm"  disabled={cheio} onClick={() => setForm({})}>Novo produto</Button></div>
          {db.produtos.some((p) => p.stock != null && p.stock <= 5) && <p role="status"><b>Stock baixo:</b> {db.produtos.filter((p) => p.stock != null && p.stock <= 5).map((p) => `${p.nome} (${p.stock})`).join(', ')}</p>}
          {db.produtos.length > 0 && <div className="filtros">
            <SearchBar placeholder="Pesquisar produto" label="Pesquisar produto" value={busca} onChange={setBusca} />
            <Selector aria-label="Filtrar por categoria" value={filtro} onChange={(e) => setFiltro(e.target.value)}><option value="">Todas as categorias</option>{cats.map((c) => <option key={c}>{c}</option>)}</Selector>
          </div>}
          {db.produtos.length > 0 && !visiveis.length && <p className="empty">Nenhum produto corresponde à pesquisa.</p>}
          <div className="ords">{[...visiveis].sort((a, b) => cats.indexOf(a.cat) - cats.indexOf(b.cat)).map((p, n, l) => (
            <Fragment key={p.id}>{(!n || l[n - 1].cat !== p.cat) && <h3 className="grupo">{p.cat}<small>{l.filter((x) => x.cat === p.cat).length}</small></h3>}
            <Card className="k-rowcard">
              {p.foto ? <img className="thumb" src={fotoUrl(p.id, p.foto)} alt="" width="76" height="76" loading="lazy" /> : <span className="thumb sem" aria-hidden="true"><Ico n="image" s={22} /></span>}
              <div className="pi"><b>{p.nome}</b>{p.custom && <span className="badge"> Personalizável</span>}<br /><small>{p.cat}</small></div>
              <div className="rt">
                <Input className="k-inline" key={`${p.id}-${p.preco}-${rev}`} type="number" min="0" step="5" defaultValue={p.preco} disabled={p.custom} aria-label={`Preço de ${p.nome}`} onBlur={(e) => Number(e.target.value) !== p.preco && acao({ kind: 'produto', id: p.id, preco: Number(e.target.value) })} />
                <Toggle checked={p.ativo} label={`${p.ativo ? 'Desativar' : 'Ativar'} ${p.nome}`} onChange={() => acao({ kind: 'produto', id: p.id, ativo: !p.ativo })} />
                <Button variant="outline" size="sm"  onClick={() => setForm(p)}>Editar</Button>
                <Button variant="outline" size="sm"  aria-label={`Apagar ${p.nome}`} onClick={() => apagar(p)}>Apagar</Button>
              </div>
            </Card></Fragment>))}</div>
          {!db.produtos.length && <p className="empty">Ainda não tens produtos. Toca em «Novo produto».</p>}
          <Dialog aberto={!!form} onClose={() => setForm(null)} largo>
            {form && <ProdutoForm key={form.id || 'novo'} cats={cats} inicial={form.id ? form : null} maxIngs={db.plano.ingredientes} onFoto={load} onSave={guardar} onFim={() => { setForm(null); load(); }} onClose={() => setForm(null)} />}
          </Dialog>
        </>}

        {tab === 'inicio' && <Inicio avancar={(p) => acao({ kind: 'pedido', id: p.id, de: p.estado })} db={db} user={user} origin={origin} ir={ir} avisar={avisar} />}
        {tab === 'pedidos' && <Mesas max={db.config.maxNumeros} pedidos={db.pedidos} />}
        {tab === 'menu' && <Combos produtos={db.produtos} onFim={load} />}
        {tab === 'restaurante' && <TempoPreparo inicial={db.config.tempoPreparo} onFim={load} />}
        {tab === 'stats' && <Estatisticas plano={db.plano} avisar={avisar} />}
        {tab === 'restaurante' && <Equipa />}
        {tab === 'restaurante' && <Restaurante key={sub} sec0={sub} db={db} user={user} origin={origin} acao={acao} avisar={avisar} load={load} />}
      </main>
    </div>
  );
}
