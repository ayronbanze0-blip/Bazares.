'use client';
import { useCallback, useEffect, useState } from 'react';
import { Logo } from './Ico';
import { Modal, useConfirm, useToast } from './ui';
import { api, apiBlob, logout, msgErro } from '@/lib/api';
import { fmt } from '@/lib/format';

const PLANOS = ['free', 'basico', 'pro', 'anual', 'business'];
const dia = (d) => (d ? new Date(d).toLocaleDateString('pt-PT') : '—');
const dh = (d) => new Date(d).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' });
const TABS = [['resumo', 'Resumo'], ['restaurantes', 'Restaurantes'], ['ativacoes', 'Ativações'], ['pagamentos', 'Pagamentos'], ['registo', 'Registo']];

// Estado do plano de um restaurante, para a etiqueta da lista.
function estado(u) {
  if (u.suspenso) return ['late', 'Suspenso'];
  if (u.plano === 'free' || !u.planoExpira) return [null, u.plano];
  const d = Math.ceil((new Date(u.planoExpira) - Date.now()) / 864e5);
  return d <= 0 ? ['late', `${u.plano} · expirado`] : d <= 7 ? ['', `${u.plano} · expira em ${d} d`] : ['livre', u.plano];
}

function Kpi({ k, v, ir }) {
  const c = <><small>{k}</small><b>{v}</b></>;
  return ir ? <button className="kpi kpi-b" onClick={ir}>{c}</button> : <div className="kpi">{c}</div>;
}

function Resumo({ r, ir }) {
  if (!r) return <div className="sk-wrap"><i className="sk" style={{ height: 90 }} /><i className="sk" style={{ height: 90 }} /></div>;
  const pct = Math.round((r.utilizadores / r.max) * 100);
  return <>
    <div className="card"><div className="ord"><b>Lotação</b><small>{r.utilizadores} de {r.max} restaurantes</small></div>
      <div className={`meter${pct >= 100 ? ' full' : pct >= 80 ? ' warn' : ''}`} role="progressbar" aria-label="Lotação" aria-valuenow={r.utilizadores} aria-valuemin={0} aria-valuemax={r.max}><i style={{ width: Math.min(100, pct) + '%' }} /></div>
      <small>{r.vagas ? `${r.vagas} vagas livres.` : 'Sem vagas: o registo está fechado.'}</small></div>
    <div className="kpis">
      <Kpi k="Receita do mês" v={fmt(r.receitaMes)} /><Kpi k="Receita total" v={fmt(r.receitaTotal)} />
      <Kpi k="Pedidos (24 h)" v={r.pedidos24h} /><Kpi k="Planos pagos" v={Object.entries(r.porPlano).filter(([p]) => p !== 'free').reduce((s, [, n]) => s + n, 0)} />
      <Kpi k="Ativações pendentes" v={r.pendentes} ir={() => ir('ativacoes')} />
      <Kpi k="A expirar (7 dias)" v={r.aExpirar} ir={() => ir('restaurantes', 'expira')} />
      <Kpi k="Expirados" v={r.expirados} ir={() => ir('restaurantes', 'expirados')} />
      <Kpi k="Suspensos" v={r.suspensos} ir={() => ir('restaurantes', 'suspensos')} />
    </div>
    <div className="card"><b>Restaurantes por plano</b>{PLANOS.map((p) => <div className="ord" key={p}><span>{p}</span><b>{r.porPlano[p] || 0}</b></div>)}</div>
  </>;
}

// Formulários de ação (plano, cortesia, apagar) numa só janela.
function AcaoModal({ acao, precos, onClose, onFeito, avisar }) {
  const u = acao?.u;
  const [f, setF] = useState({});
  const [erro, setErro] = useState('');
  useEffect(() => { if (acao) { setF({ plano: u.plano === 'free' ? 'basico' : u.plano, meses: 1, dias: 7, valor: '', referencia: '', confirmar: '' }); setErro(''); } }, [acao, u]);
  if (!acao) return null;
  const auto = (precos[f.plano] || 0) * (Number(f.meses) || 1);
  async function enviar(e) {
    e.preventDefault(); setErro('');
    const r = acao.tipo === 'apagar'
      ? await api('/admin/apagar', { method: 'POST', body: { email: u.email, confirmar: f.confirmar } })
      : await api('/admin/plano', { method: 'POST', body: acao.tipo === 'cortesia' ? { email: u.email, plano: f.plano, dias: Number(f.dias) } : { email: u.email, plano: f.plano, meses: Number(f.meses), valor: f.valor === '' ? undefined : Number(f.valor), referencia: f.referencia } });
    if (!r.ok) return setErro(msgErro(r));
    avisar(acao.tipo === 'apagar' ? 'Restaurante apagado.' : `Plano ${f.plano} ativo para ${u.restaurante}.`, true);
    onFeito();
  }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="pf" onSubmit={enviar}>
      <h3>{acao.tipo === 'apagar' ? 'Apagar restaurante' : acao.tipo === 'cortesia' ? 'Dias de cortesia' : 'Ativar / renovar plano'}</h3>
      <p><b>{u.restaurante}</b> <small>{u.email}</small></p>
      {acao.tipo === 'apagar' ? <>
        <p className="msg">Apaga o cardápio, os pedidos e as fotos de forma definitiva. Os pagamentos ficam no histórico. Escreve o email para confirmar.</p>
        <label className="fld">Email do restaurante<input value={f.confirmar || ''} onChange={set('confirmar')} autoComplete="off" required /></label>
      </> : <>
        <label className="fld">Plano<select value={f.plano || ''} onChange={set('plano')}>{PLANOS.map((p) => <option key={p}>{p}</option>)}</select></label>
        {acao.tipo === 'cortesia'
          ? <label className="fld">Dias (sem pagamento registado)<input type="number" min="1" max="365" value={f.dias || ''} onChange={set('dias')} required /></label>
          : <><label className="fld">Meses<input type="number" min="1" max="24" value={f.meses || ''} onChange={set('meses')} required /></label>
            <label className="fld">Valor recebido (MT)<input type="number" min="0" inputMode="numeric" placeholder={`Automático: ${auto} MT`} value={f.valor ?? ''} onChange={set('valor')} /></label>
            <label className="fld">Referência do pagamento (opcional)<input maxLength={80} value={f.referencia || ''} onChange={set('referencia')} /></label></>}
      </>}
      {erro && <p className="msg" role="alert">{erro}</p>}
      <div className="row"><button type="button" className="btn btn-g" style={{ flex: 1 }} onClick={onClose}>Cancelar</button><button className={`btn ${acao.tipo === 'apagar' ? 'btn-d' : 'btn-p'}`} style={{ flex: 1 }}>{acao.tipo === 'apagar' ? 'Apagar' : 'Guardar'}</button></div>
    </form>
  );
}

function Linha({ u, abrir, pedir, avisar, recarregar, mostrarSenha }) {
  const [det, setDet] = useState(null);
  const [aberto, setAberto] = useState(false);
  const [cls, txt] = estado(u);
  async function alternar() {
    setAberto(!aberto);
    if (!det) { const r = await api(`/admin/utilizadores/${u.id}`); if (r.ok) setDet(r.data); }
  }
  async function suspender() {
    const susp = !u.suspenso;
    if (!(await pedir({ titulo: susp ? 'Suspender restaurante?' : 'Reativar restaurante?', texto: susp ? `${u.restaurante} deixa de entrar e o cardápio fica indisponível.` : `${u.restaurante} volta a funcionar.`, ok: susp ? 'Suspender' : 'Reativar', perigo: susp }))) return;
    const r = await api('/admin/suspender', { method: 'POST', body: { email: u.email, suspenso: susp } });
    if (r.ok) { avisar(susp ? 'Restaurante suspenso.' : 'Restaurante reativado.', true); recarregar(); } else avisar(msgErro(r));
  }
  async function reset() {
    if (!(await pedir({ titulo: 'Gerar palavra-passe temporária?', texto: `A palavra-passe atual de ${u.email} deixa de funcionar.`, ok: 'Gerar' }))) return;
    const r = await api('/admin/reset-senha', { method: 'POST', body: { email: u.email } });
    if (r.ok) mostrarSenha({ email: u.email, senha: r.data.senhaTemporaria }); else avisar(msgErro(r));
  }
  return (
    <div className="card pf">
      <div className="ord"><div><b>{u.restaurante}</b><br /><small>{u.email}</small></div><span className={`badge${cls ? ' ' + cls : ''}`}>{txt}</span></div>
      <small>{u._count.pedidos} pedidos · criado em {dia(u.createdAt)}{u.planoExpira ? ` · plano até ${dia(u.planoExpira)}` : ''}</small>
      <div className="row wrap"><button className="btn btn-p btn-sm" onClick={() => abrir({ tipo: 'plano', u })}>Ativar / renovar</button><button className="btn btn-g btn-sm" onClick={() => abrir({ tipo: 'cortesia', u })}>Cortesia</button><button className="btn btn-g btn-sm" onClick={alternar} aria-expanded={aberto}>{aberto ? 'Esconder' : 'Detalhes'}</button></div>
      {aberto && <div className="det-box">{!det ? <i className="sk" style={{ height: 70 }} /> : <>
        <div className="ord"><span>Último pedido</span><b>{det.ultimoPedido ? dh(det.ultimoPedido) : 'nunca'}</b></div>
        <div className="ord"><span>Pedidos nas últimas 24 h</span><b>{det.pedidos24h}</b></div>
        <div className="ord"><span>Produtos</span><b>{det._count.produtos}</b></div>
        <div className="ord"><span>Tipo · fuso</span><b>{det.tipo} · {det.tz}</b></div>
        <div className="ord"><span>Nome do dono</span><b>{det.nome}</b></div>
        {det.pagamentos.length > 0 && <><small>Pagamentos recentes</small>{det.pagamentos.map((p) => <div className="ord" key={p.id}><span>{dia(p.createdAt)} · {p.plano}{p.meses ? ` · ${p.meses} m` : ''}</span><b>{fmt(p.valor)}</b></div>)}</>}
        <div className="row wrap"><button className="btn btn-g btn-sm" onClick={reset}>Nova palavra-passe</button><button className="btn btn-g btn-sm" onClick={suspender}>{u.suspenso ? 'Reativar' : 'Suspender'}</button><button className="btn btn-g btn-sm" onClick={() => abrir({ tipo: 'apagar', u })}>Apagar</button></div>
      </>}</div>}
    </div>
  );
}

function Restaurantes({ filtroInicial, precos, pedir, avisar, abrir, versao, mostrarSenha, recarregarTudo }) {
  const [q, setQ] = useState('');
  const [plano, setPlano] = useState('');
  const [filtro, setFiltro] = useState(filtroInicial || '');
  const [lista, setLista] = useState(null);
  const [total, setTotal] = useState(0);
  const [pag, setPag] = useState(0);
  useEffect(() => { setFiltro(filtroInicial || ''); }, [filtroInicial]);

  const buscar = useCallback(async (p) => {
    const r = await api(`/admin/utilizadores?${new URLSearchParams({ q, plano, filtro, p })}`);
    if (r.status === 401 || r.status === 403) return logout();
    if (!r.ok) return avisar(msgErro(r));
    setLista((cur) => (p ? [...(cur || []), ...r.data.utilizadores] : r.data.utilizadores)); setTotal(r.data.total); setPag(p);
  }, [q, plano, filtro, avisar]);
  useEffect(() => { const t = setTimeout(() => buscar(0), 250); return () => clearTimeout(t); }, [buscar, versao]);

  async function csv() {
    const r = await apiBlob(`/admin/utilizadores?${new URLSearchParams({ q, plano, filtro, formato: 'csv' })}`);
    if (!r.ok) return avisar(msgErro(r));
    const a = document.createElement('a'); a.href = URL.createObjectURL(r.blob); a.download = 'doi-restaurantes.csv'; a.click(); URL.revokeObjectURL(a.href);
  }
  const FILTROS = [['', 'Todos'], ['expira', 'A expirar'], ['expirados', 'Expirados'], ['suspensos', 'Suspensos']];
  return <>
    <input placeholder="Pesquisar por email, nome ou restaurante" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Pesquisar restaurantes" />
    <div className="chips-f" role="group" aria-label="Filtros">{FILTROS.map(([k, n]) => <button key={k} className={filtro === k ? 'on' : ''} aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{n}</button>)}
      <select value={plano} onChange={(e) => setPlano(e.target.value)} aria-label="Plano"><option value="">Todos os planos</option>{PLANOS.map((p) => <option key={p}>{p}</option>)}</select></div>
    <div className="ord"><small>{lista ? `${total} resultado${total === 1 ? '' : 's'}` : ''}</small><button className="btn btn-g btn-sm" onClick={csv}>Exportar CSV</button></div>
    {!lista && <div className="sk-wrap"><i className="sk" style={{ height: 110 }} /><i className="sk" style={{ height: 110 }} /></div>}
    <div className="ords">{lista?.map((u) => <Linha key={u.id} u={u} abrir={abrir} pedir={pedir} avisar={avisar} recarregar={recarregarTudo} mostrarSenha={mostrarSenha} />)}</div>
    {lista && !lista.length && <p className="empty">Sem resultados.</p>}
    {lista && lista.length < total && <button className="btn btn-g btn-sm" onClick={() => buscar(pag + 1)}>Carregar mais</button>}
  </>;
}

function Ativacoes({ precos, avisar, pedir, recarregarTudo, versao }) {
  const [lista, setLista] = useState(null);
  const [todas, setTodas] = useState(false);
  const [valores, setValores] = useState({});
  const [codigo, setCodigo] = useState('');
  const carregar = useCallback(async () => { const r = await api(`/admin/solicitacoes${codigo.length === 7 ? `?codigo=${codigo}` : todas ? '?estado=todas' : ''}`); if (r.ok) setLista(r.data.solicitacoes); }, [todas, codigo]);
  useEffect(() => { carregar(); }, [carregar, versao]);
  async function decidir(s, acao) {
    if (acao === 'recusar' && !(await pedir({ titulo: 'Recusar pedido?', texto: `${s.user.restaurante} é avisado de que o pagamento não foi confirmado.`, ok: 'Recusar', perigo: true }))) return;
    const r = await api(`/admin/solicitacoes/${s.id}/${acao}`, { method: 'POST', body: acao === 'aprovar' && valores[s.id] ? { valor: Number(valores[s.id]) } : {} });
    if (r.ok) { avisar(acao === 'aprovar' ? `Plano ${s.plano} ativo para ${s.user.restaurante}.` : 'Pedido recusado.', true); recarregarTudo(); } else avisar(msgErro(r));
  }
  return <>
    <div className="ord"><h2>Pedidos de ativação</h2><label className="chk"><input type="checkbox" checked={todas} onChange={(e) => setTodas(e.target.checked)} />Ver todos</label></div>
    <p><small>Confirma o pagamento no teu telemóvel e aprova. O restaurante avisa pelo painel que já pagou.</small></p>
    <input placeholder="Pesquisar código (XXX-XXX)" aria-label="Pesquisar por código" maxLength={7} autoCapitalize="characters" value={codigo} onChange={(e) => { const c = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); setCodigo(c.length > 3 ? `${c.slice(0, 3)}-${c.slice(3)}` : c); }} />
    {!lista && <div className="sk-wrap"><i className="sk" style={{ height: 110 }} /></div>}
    {lista?.map((s) => { const esperado = (precos[s.plano] || 0) * s.meses; return (
      <div className="card pf" key={s.id}>
        <div className="ord"><div><b>{s.user.nome} · {s.referencia || 'sem código'}</b><br /><small>{s.user.restaurante} · {s.user.email}</small></div><span className={`badge${s.estado === 'aprovada' ? ' livre' : s.estado === 'recusada' ? ' late' : ''}`}>{s.estado === 'pendente' ? 'Pago, à espera da confirmação' : s.estado}</span></div>
        <div className="ord"><span>Plano <b>{s.plano}</b> · {s.meses} {s.meses === 1 ? 'mês' : 'meses'}</span><b>{fmt(esperado)}</b></div>
        <small>Pedido em {dh(s.createdAt)}</small>
        {s.estado === 'pendente' && <>
          <label className="fld">Valor recebido (MT)<input type="number" min="0" inputMode="numeric" placeholder={`Automático: ${esperado} MT`} value={valores[s.id] || ''} onChange={(e) => setValores({ ...valores, [s.id]: e.target.value })} /></label>
          <div className="row"><button className="btn btn-g btn-sm" style={{ flex: 1 }} onClick={() => decidir(s, 'recusar')}>Recusar</button><button className="btn btn-p btn-sm" style={{ flex: 1 }} onClick={() => decidir(s, 'aprovar')}>Aprovar e ativar</button></div></>}
      </div>); })}
    {lista && !lista.length && <p className="empty">Sem pedidos {todas ? '' : 'pendentes'}.</p>}
  </>;
}

function Pagamentos({ avisar, versao }) {
  const [d, setD] = useState(null);
  const [pag, setPag] = useState(0);
  const carregar = useCallback(async (p) => { const r = await api(`/admin/pagamentos?p=${p}`); if (!r.ok) return avisar(msgErro(r)); setD((c) => (p && c ? { ...r.data, pagamentos: [...c.pagamentos, ...r.data.pagamentos] } : r.data)); setPag(p); }, [avisar]);
  useEffect(() => { carregar(0); }, [carregar, versao]);
  if (!d) return <div className="sk-wrap"><i className="sk" style={{ height: 90 }} /></div>;
  return <>
    <div className="kpis three"><Kpi k="Este mês" v={fmt(d.receitaMes)} /><Kpi k="Total" v={fmt(d.receitaTotal)} /><Kpi k="Pagamentos" v={d.total} /></div>
    {d.pagamentos.map((p) => <div className="card ord" key={p.id}><div><b>{p.restaurante}</b><br /><small>{dh(p.createdAt)} · {p.plano}{p.meses ? ` · ${p.meses} m` : ''}{p.referencia ? ` · ${p.referencia}` : ''}</small></div><b>{fmt(p.valor)}</b></div>)}
    {!d.pagamentos.length && <p className="empty">Ainda sem pagamentos registados.</p>}
    {d.pagamentos.length < d.total && <button className="btn btn-g btn-sm" onClick={() => carregar(pag + 1)}>Carregar mais</button>}
  </>;
}

function Registo({ versao }) {
  const [l, setL] = useState(null);
  useEffect(() => { api('/admin/registo').then((r) => r.ok && setL(r.data.registo)); }, [versao]);
  if (!l) return <div className="sk-wrap"><i className="sk" style={{ height: 90 }} /></div>;
  return <>{l.map((x) => <div className="card ord" key={x.id}><div><b>{x.acao}</b> <small>{x.alvo}</small><br /><small>{x.detalhe}</small></div><small>{dh(x.createdAt)}</small></div>)}{!l.length && <p className="empty">Sem ações registadas.</p>}</>;
}

export default function Admin({ user }) {
  const [tab, setTab] = useState('resumo');
  const [filtro, setFiltro] = useState('');
  const [resumo, setResumo] = useState(null);
  const [precos, setPrecos] = useState({});
  const [acao, setAcao] = useState(null);
  const [senha, setSenha] = useState(null);
  const [versao, setVersao] = useState(0);
  const [pedir, confirmar] = useConfirm();
  const [avisar, toast] = useToast();

  const carregarResumo = useCallback(async () => { const r = await api('/admin/resumo'); if (r.status === 401 || r.status === 403) return logout(); if (r.ok) setResumo(r.data); }, []);
  useEffect(() => { carregarResumo(); api('/planos').then((r) => r.ok && setPrecos(Object.fromEntries(r.data.planos.map((p) => [p.id, p.preco])))); }, [carregarResumo, versao]);
  const recarregarTudo = () => setVersao((v) => v + 1);
  const ir = (t, f = '') => { setFiltro(f); setTab(t); };

  return (
    <div className="app">
      {confirmar}{toast}
      <div className="top"><Logo /><b className="sp">Administração</b><button className="btn btn-g btn-sm" onClick={logout}>Sair</button></div>
      <nav className="tabs" aria-label="Administração">{TABS.map(([k, n]) => <button key={k} className={k === tab ? 'on' : ''} aria-current={k === tab ? 'page' : undefined} onClick={() => ir(k)}>{n}{k === 'ativacoes' && resumo?.pendentes ? ` (${resumo.pendentes})` : ''}</button>)}</nav>
      <main className="wrap pv wide" id="conteudo">
        {tab === 'resumo' && <Resumo r={resumo} ir={ir} />}
        {tab === 'restaurantes' && <Restaurantes filtroInicial={filtro} precos={precos} pedir={pedir} avisar={avisar} abrir={setAcao} versao={versao} mostrarSenha={setSenha} recarregarTudo={recarregarTudo} />}
        {tab === 'ativacoes' && <Ativacoes precos={precos} avisar={avisar} pedir={pedir} recarregarTudo={recarregarTudo} versao={versao} />}
        {tab === 'pagamentos' && <Pagamentos avisar={avisar} versao={versao} />}
        {tab === 'registo' && <Registo versao={versao} />}
        <small>Sessão de administrador: {user.email}.</small>
      </main>
      <Modal aberto={!!acao} onClose={() => setAcao(null)} className="dlg dlg-l" label="Ação">
        <AcaoModal acao={acao} precos={precos} avisar={avisar} onClose={() => setAcao(null)} onFeito={() => { setAcao(null); recarregarTudo(); }} />
      </Modal>
      <Modal aberto={!!senha} onClose={() => setSenha(null)} label="Palavra-passe temporária">
        {senha && <div className="cf"><h3>Palavra-passe temporária</h3><p>Entrega a <b>{senha.email}</b>. Só aparece agora.</p>
          <input readOnly value={senha.senha} onFocus={(e) => e.target.select()} aria-label="Palavra-passe temporária" />
          <div className="row"><button className="btn btn-g" style={{ flex: 1 }} onClick={() => navigator.clipboard?.writeText(senha.senha).then(() => avisar('Copiada.', true))}>Copiar</button><button className="btn btn-p" style={{ flex: 1 }} onClick={() => setSenha(null)}>Fechar</button></div></div>}
      </Modal>
    </div>
  );
}
