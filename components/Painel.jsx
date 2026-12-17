'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import Inicio from './Inicio';
import Ico, { Logo } from './Ico';
import ProdutoForm from './ProdutoForm';
import Estatisticas from './Estatisticas';
import Restaurante from './Restaurante';
import { Carregando, Modal, useConfirm, useToast } from './ui';
import { Linha } from './Pedido';
import { api, fotoUrl, logout, msgErro, urlMarca } from '@/lib/api';
import { fmt, ativo } from '@/lib/format';
import { usePedidos } from '@/lib/usePedidos';
import { ATRASO, EST, NEXT, minutos as min, numPedido, talao } from '@/lib/pedidos';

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

  if (!db) return <Carregando erro={erro} />;

  // Todas as ações passam por aqui: se o servidor recusar (limite do plano, estado inválido…), o dono vê o motivo.
  const acao = async (body) => { const r = await patch(body); if (!r.ok) { avisar(msgErro(r)); setRev((x) => x + 1); } else avisar(body.kind === 'pedido' ? (body.estado === 'cancelado' ? 'Pedido cancelado.' : 'Pedido actualizado.') : body.kind === 'apagar' ? 'Produto apagado.' : 'Alterações guardadas.', true); return r; };
  const cancelar = async (p) => { if (await pedir({ titulo: `Cancelar o pedido #${numPedido(p)}?`, texto: `Nº ${p.mesa} · o cliente é avisado e o pedido deixa de contar para o limite diário.`, ok: 'Cancelar pedido', nao: 'Manter', perigo: true })) acao({ kind: 'pedido', id: p.id, estado: 'cancelado' }); };
  const apagar = async (p) => { if (await pedir({ titulo: `Apagar ${p.nome}?`, texto: 'Esta ação não se pode desfazer. Para esconder temporariamente, desativa o produto.', ok: 'Apagar', perigo: true })) acao({ kind: 'apagar', id: p.id }); };

  const guardar = async (b, id) => {
    const { custom, ...resto } = b;
    const r = id
      ? await api('/painel', { method: 'PATCH', body: { kind: 'editar', id, nome: b.nome, cat: b.cat, descr: b.descr, ...(custom ? { ings: b.ings } : { preco: b.preco }) } })
      : await api('/painel/produtos', { method: 'POST', body: { ...resto, custom } });
    return r.ok ? { id: id || r.data.id } : { erro: msgErro(r, 'Não foi possível guardar.') };
  };

  const inicio = new Date(db.config.inicioHoje); // «hoje» = o do servidor, no fuso do restaurante
  const h = db.pedidos.filter((p) => new Date(p.createdAt) >= inicio && p.estado !== 'cancelado');
  const vendas = h.reduce((s, p) => s + p.total, 0);
  const pend = db.pedidos.filter(ativo);
  const cats = [...new Set(db.produtos.map((p) => p.cat))];
  const semAcento = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const visiveis = db.produtos.filter((p) => (!filtro || !cats.includes(filtro) || p.cat === filtro) && semAcento(p.nome).includes(semAcento(busca.trim())));
  const imprimir = (p) => { if (!talao(p, user.restaurante)) avisar('Permite janelas pop-up para imprimir o talão.'); };
  const cheio = db.plano.uso.produtos.pct >= 100;

  return (
    <div className="app has-dock">
      {confirmar}{toast}
      <div className="top noprint">{db.config.logo ? <img className="selo-p" src={urlMarca(user.id, 'logo', db.config.logo)} alt={user.restaurante} style={{ objectFit: 'cover' }} /> : <img className="selo-p" src="/doi-selo.svg" alt="DOI" />}<b className="sp">{user.restaurante}</b><button className="ib-btn sino" onClick={() => ir('pedidos')} aria-label="Ver pedidos"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20h4" /></svg>{db.pedidos.some((p) => ['recebido', 'novo'].includes(p.estado)) && <i>{db.pedidos.filter((p) => ['recebido', 'novo'].includes(p.estado)).length}</i>}</button><span className={`live${ligado ? ' on' : ''}`} title={ligado ? 'Pedidos em tempo real' : 'A atualizar de 8 em 8 segundos'}>{ligado ? 'Ao vivo' : 'A reconectar'}</span><button className="ib-btn" onClick={logout} aria-label="Sair" title="Sair"><Ico n="out" s={18} /></button></div>
      <nav className="tabs dock noprint" aria-label="Painel">{TABS.map(([k, n, i]) => <button key={k} className={`${k === tab ? 'on' : ''}${k === 'menu' ? ' so-desk' : ''}`} aria-current={k === tab ? 'page' : undefined} onClick={() => ir(k)}><Ico n={i} s={22} /><span>{n}</span>{k === 'pedidos' && pend.length > 0 && <span className="n" aria-label={`${pend.length} em curso`}>{pend.length}</span>}</button>)}</nav>
      <main className="wrap pv wide" id="conteudo">
        {erro && <p className="msg" role="alert">{erro}</p>}
        {db.plano.expirado && <p className="msg" role="alert">A subscrição expirou: a loja não aceita novos pedidos. Renova para reativar (Perfil › Plano).</p>}
        {aviso && <p className="msg ok" role="status">{aviso}</p>}

        {tab === 'pedidos' && <>
          <div className="kpis">{[['Pedidos hoje', h.length], ['Vendas do dia', fmt(vendas)], ['Pendentes', pend.length], ['Ticket médio', fmt(h.length ? Math.round(vendas / h.length) : 0)]].map(([k, v]) => <div className="kpi" key={k}><small>{k}</small><b>{v}</b></div>)}</div>
          <div className="ord"><h2>Em curso</h2><Link className="btn btn-g btn-sm" href="/cozinha">Abrir cozinha</Link></div>
          <div className="ords">{pend.map((p) => (
            <Linha p={p} key={p.id}>
              {min(p) >= ATRASO && <span className="badge late">Atrasado · {min(p)} min</span>}
              <span className="badge">{EST[p.estado]}</span>
              <button className="btn btn-p btn-sm" onClick={() => acao({ kind: 'pedido', id: p.id, de: p.estado })}>{NEXT[p.estado]}</button>
              <button className="btn btn-g btn-sm" onClick={() => cancelar(p)}>Cancelar</button>
              <button className="btn btn-g btn-sm" onClick={() => imprimir(p)}>Talão</button>
            </Linha>))}</div>
          {!pend.length && <p className="empty">Sem pedidos em curso. Os novos aparecem aqui automaticamente.</p>}

          <details className="card" open={hist.aberto} onToggle={(e) => e.currentTarget.open !== hist.aberto && setHist((x) => ({ ...x, aberto: e.currentTarget.open }))}><summary><b>Histórico de pedidos</b>{db.plano.historicoDias ? <small> · últimos {db.plano.historicoDias} dias</small> : null}</summary>
            <input placeholder="Pesquisar por nº do pedido ou número do cliente" inputMode="numeric" value={hist.q} onChange={(e) => setHist((x) => ({ ...x, q: e.target.value }))} aria-label="Pesquisar pedidos" style={{ margin: '12px 0' }} />
            {hist.pedidos.map((p) => <Linha p={p} key={p.id}><span className={`badge${p.estado === 'cancelado' ? ' late' : ' livre'}`}>{EST[p.estado]}</span></Linha>)}
            {!hist.pedidos.length && <p className="empty">Sem resultados.</p>}
            {hist.pedidos.length < hist.total && <button className="btn btn-g btn-sm" onClick={() => carregarHist(hist.q, hist.p + 1)}>Carregar mais</button>}
          </details>
        </>}

        {tab === 'menu' && <>
          <div className="ord"><h2>Menu</h2>{cheio && <small>Limite de produtos ativos do plano atingido.</small>}<button className="btn btn-p btn-sm" disabled={cheio} onClick={() => setForm({})}>Novo produto</button></div>
          {db.produtos.length > 0 && <div className="filtros">
            <input type="search" placeholder="Pesquisar produto" aria-label="Pesquisar produto" value={busca} onChange={(e) => setBusca(e.target.value)} />
            <select aria-label="Filtrar por categoria" value={filtro} onChange={(e) => setFiltro(e.target.value)}><option value="">Todas as categorias</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
          </div>}
          {db.produtos.length > 0 && !visiveis.length && <p className="empty">Nenhum produto corresponde à pesquisa.</p>}
          <div className="ords">{visiveis.map((p) => (
            <div className="card ord prod" key={p.id}>
              {p.foto ? <img className="thumb" src={fotoUrl(p.id, p.foto)} alt="" width="76" height="76" loading="lazy" /> : null}
              <div className="pi"><b>{p.nome}</b>{p.custom && <span className="badge"> Personalizável</span>}<br /><small>{p.cat}</small></div>
              <div className="rt">
                <input key={`${p.id}-${p.preco}-${rev}`} type="number" min="0" step="5" defaultValue={p.preco} disabled={p.custom} aria-label={`Preço de ${p.nome}`} onBlur={(e) => Number(e.target.value) !== p.preco && acao({ kind: 'produto', id: p.id, preco: Number(e.target.value) })} />
                <button className={`sw${p.ativo ? ' on' : ''}`} role="switch" aria-checked={p.ativo} aria-label={`${p.ativo ? 'Desativar' : 'Ativar'} ${p.nome}`} onClick={() => acao({ kind: 'produto', id: p.id, ativo: !p.ativo })} />
                <button className="btn btn-g btn-sm" onClick={() => setForm(p)}>Editar</button>
                <button className="btn btn-g btn-sm" aria-label={`Apagar ${p.nome}`} onClick={() => apagar(p)}>Apagar</button>
              </div>
            </div>))}</div>
          {!db.produtos.length && <p className="empty">Ainda não tens produtos. Toca em «Novo produto».</p>}
          <Modal aberto={!!form} onClose={() => setForm(null)} className="dlg dlg-l" label="Produto">
            {form && <ProdutoForm key={form.id || 'novo'} cats={cats} inicial={form.id ? form : null} maxIngs={db.plano.ingredientes} onFoto={load} onSave={guardar} onFim={() => { setForm(null); load(); }} onClose={() => setForm(null)} />}
          </Modal>
        </>}

        {tab === 'inicio' && <Inicio db={db} user={user} origin={origin} ir={ir} avisar={avisar} />}
        {tab === 'stats' && <Estatisticas plano={db.plano} avisar={avisar} />}
        {tab === 'restaurante' && <Restaurante key={sub} sec0={sub} db={db} user={user} origin={origin} acao={acao} avisar={avisar} load={load} />}
      </main>
    </div>
  );
}
