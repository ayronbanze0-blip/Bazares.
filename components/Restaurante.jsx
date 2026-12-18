'use client';
import { useEffect, useState } from 'react';
import QR from './QR';
import Marca from './Marca';
import { api, msgErro } from '@/lib/api';
import { PAGAMENTO, wa } from '@/lib/config';
import { fmt } from '@/lib/format';

// Indicador de utilização: aviso discreto aos 80 %, limite aos 100 %.
function Uso({ nome, u }) {
  if (!u.max) return <div className="ord"><span>{nome}</span><small>{u.v} · ilimitado</small></div>;
  const cls = u.pct >= 100 ? ' full' : u.pct >= 80 ? ' warn' : '';
  return <div className="uso"><div className="ord"><span>{nome}</span><small>{u.v} / {u.max}</small></div>
    <div className={`meter${cls}`} role="progressbar" aria-label={nome} aria-valuenow={u.v} aria-valuemin={0} aria-valuemax={u.max}><i style={{ width: Math.min(100, u.pct) + '%' }} /></div>
    {u.pct >= 100 ? <small className="aviso full">Limite atingido.</small> : u.pct >= 80 ? <small className="aviso">Perto do limite ({u.pct}%).</small> : null}</div>;
}

const LINHAS = [['Pedidos por dia', 'pedidosDia'], ['Produtos', 'produtos'], ['Categorias', 'categorias'], ['Histórico (dias)', 'historicoDias'], ['Horas por dia', 'horasMax'], ['Ecrã da cozinha', 'cozinha'], ['Estatísticas', 'estatisticas'], ['Exportar vendas', 'exportar'], ['Pausar pedidos', 'pausa'], ['Tema e descrição do cardápio', 'marca']];
const valor = (v) => (v === null ? 'Ilimitado' : v === true ? 'Sim' : v === false || v === 'nao' || v === undefined ? '—' : v === 'basicas' ? 'Básicas' : v === 'completas' ? 'Completas' : v);
function Comparar({ planos, atual }) {
  return <div className="cmp">{planos.map((p) => <details key={p.id} open={p.id === atual || p.id === 'anual'} className={p.id === 'anual' ? 'top-p' : ''}>
    <summary><b>{p.nome}{p.id === atual && <span className="badge">Atual</span>}</b><span>{p.preco ? `${fmt(p.preco)}/${p.periodo > 1 ? 'ano' : 'mês'}` : 'Grátis'}</span></summary>
    {LINHAS.map(([n, k]) => <div className="ord" key={k}><span>{n}</span><b>{valor(p[k])}</b></div>)}</details>)}</div>;
}

const FUSOS = [['Africa/Maputo', 'Moçambique (Maputo)'], ['Africa/Johannesburg', 'África do Sul'], ['Africa/Luanda', 'Angola'], ['Europe/Lisbon', 'Portugal'], ['UTC', 'UTC']];

export default function Restaurante({ db, user, origin, acao, avisar, load, sec0 = '' }) {
  const { plano, config } = db;
  const [hr, setHr] = useState({ a: config.horario[0], f: config.horario[1] });
  const [nome, setNome] = useState(user.restaurante);
  const [tz, setTz] = useState(config.tz);
  const [pin, setPin] = useState('');
  const [sec, setSec] = useState(['perfil', 'rest', 'plano', 'seg'].includes(sec0) ? sec0 : 'perfil');
  const [pf, setPf] = useState({ nome: user.nome || '', restaurante: user.restaurante });
  const [sn, setSn] = useState({ atual: '', nova: '' });
  const [planos, setPlanos] = useState([]);
  const [info, setInfo] = useState(null);
  const [escolhido, setEscolhido] = useState('');
  const [sel, setSel] = useState('');
  const [mesesP, setMesesP] = useState(1);
  const link = `${origin}/cardapio?id=${user.id}`;

  const [falhou, setFalhou] = useState(false);
  const carregarPlanos = async (esc = escolhido, tentativas = 3) => {
    setFalhou(false);
    for (let i = 0; i < tentativas; i++) { // o servidor gratuito pode estar a «acordar»: tenta de novo antes de desistir
      const r = await api('/planos');
      if (r.ok && Array.isArray(r.data?.planos)) {
        const pagos = r.data.planos.filter((p) => p.preco > 0);
        setInfo(r.data); setPlanos(pagos);
        setSel((pagos.find((p) => esc && p.nome.toLowerCase().includes(esc.toLowerCase())) || pagos[0])?.id || '');
        return;
      }
      if (i < tentativas - 1) await new Promise((ok) => setTimeout(ok, 2500));
    }
    setFalhou(true);
  };
  useEffect(() => {
    let esc = ''; try { esc = localStorage.getItem('doi.plano') || ''; } catch {}
    setEscolhido(esc);
    carregarPlanos(esc);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setHr({ a: config.horario[0], f: config.horario[1] }); }, [config.horario]);

  const guardar = async (body, ok) => { const r = await acao(body); if (r.ok) avisar(ok, true); return r; };
  async function perfil(e) {
    e.preventDefault();
    const r = await api('/auth/perfil', { method: 'POST', body: pf });
    if (r.ok) location.reload(); else avisar(msgErro(r));
  }
  async function senha(e) {
    e.preventDefault();
    const r = await api('/auth/senha', { method: 'POST', body: sn });
    if (r.ok) { setSn({ atual: '', nova: '' }); avisar('Palavra-passe alterada.', true); } else avisar(msgErro(r));
  }
  const pl = planos.find((p) => p.id === sel);
  const sol = config.solicitacao;
  const numero = info?.pagamento?.numero || PAGAMENTO;
  const zap = sol && wa(`Oi, chamo-me ${user.nome}, efectuei o pagamento do serviço doI com o código ${sol.referencia}.`);
  async function solicitar() {
    const r = await api('/painel/plano/solicitar', { method: 'POST', body: { plano: sel, meses: Number(mesesP) || 1 } });
    if (r.ok) { avisar('Código gerado. Envia-o agora pelo WhatsApp.', true); load(); } else avisar(msgErro(r));
  }
  const fusos = FUSOS.some(([v]) => v === config.tz) ? FUSOS : [[config.tz, config.tz], ...FUSOS];

  return <div className="rest" data-v={sec}>
    <h2 className="noprint">Definições</h2>
    <div className="seg noprint" role="group" aria-label="Secções">{[['perfil', 'Perfil'], ['rest', 'Restaurante'], ['plano', 'Plano'], ['seg', 'Segurança']].map(([k, n]) => <button key={k} className={k === sec ? 'on' : ''} aria-pressed={k === sec} onClick={() => setSec(k)}>{n}</button>)}</div>
    <form className="card noprint" data-s="perfil" onSubmit={perfil}><h3>O teu perfil</h3>
      <small>{user.email}</small>
      <label className="fld">O teu nome<input required minLength={2} maxLength={60} value={pf.nome} onChange={(e) => setPf({ ...pf, nome: e.target.value })} /></label>
      <label className="fld">Nome do restaurante<input required minLength={2} maxLength={60} value={pf.restaurante} onChange={(e) => setPf({ ...pf, restaurante: e.target.value })} /></label>
      <button className="btn btn-p">Guardar perfil</button></form>
    <div className="card noprint" data-s="perfil"><Marca avisar={avisar} onMudou={load} nome={user.restaurante} /></div>
    {falhou && <div className="card noprint" data-s="plano" role="alert"><h3>Mudar de plano</h3>
      <p>Não foi possível carregar os pacotes. Verifica a internet e tenta de novo.</p>
      <button className="btn btn-p" onClick={() => carregarPlanos(escolhido)}>Tentar de novo</button>
      {wa('Olá! Quero mudar de plano no doI.') && <a className="btn btn-g" href={wa('Olá! Quero mudar de plano no doI.')} target="_blank" rel="noopener noreferrer">Pedir a mudança por WhatsApp</a>}</div>}
    {!info && !falhou && <div className="card noprint" data-s="plano"><h3>Mudar de plano</h3><p>A carregar os pacotes…</p></div>}
    {info && <div className="card noprint" data-s="plano"><h3>Compara os pacotes</h3><Comparar planos={info.planos} atual={plano.id} /></div>}

    <div data-s="plano" className="card noprint"><h3>{plano.nome}{plano.expira && <small> · {plano.expirado ? 'expirou' : 'válido até'} {new Date(plano.expira).toLocaleDateString('pt-PT')}</small>}</h3>
      <p>Utilização do plano</p>
      <Uso nome="Pedidos hoje" u={plano.uso.pedidos} /><Uso nome="Produtos ativos" u={plano.uso.produtos} /><Uso nome="Categorias" u={plano.uso.categorias} /></div>

    {planos.length > 0 && <div data-s="plano" className="card noprint"><h3>Mudar de plano</h3>
      {sol ? <div className="codigo" role="status">
        <small>O teu código de identificação</small>
        <b>{sol.referencia}</b>
        <button className="lnk" onClick={() => navigator.clipboard?.writeText(sol.referencia).then(() => avisar('Código copiado.', true))}>Copiar código</button>
        <span className="badge">Pago, à espera da confirmação</span>
        <a className="btn btn-p" href={zap} target="_blank" rel="noopener noreferrer">Enviar código no WhatsApp</a>
        <small>Anexa o comprovativo na mesma conversa. O plano {sol.plano} é ativado depois da confirmação.</small>
      </div> : <>
        <ol className="passos">
          <li>Escolhe o pacote.</li>
          <li>Paga o valor para o número <b>{numero}</b>.</li>
          <li>Gera o teu código e envia-o com o comprovativo.</li>
        </ol>
        {escolhido && <small>Escolheste o plano {escolhido} ao criar a conta.</small>}
        <div className="g2">
          <label className="fld">Pacote<select value={sel} onChange={(e) => setSel(e.target.value)}>{planos.map((p) => <option key={p.id} value={p.id}>{p.nome} · {fmt(p.preco)}/{p.periodo > 1 ? 'ano' : 'mês'}</option>)}</select></label>
          {!(pl?.periodo > 1) && <label className="fld">Meses<input type="number" min="1" max="12" value={mesesP} onChange={(e) => setMesesP(e.target.value)} /></label>}
        </div>
        {pl && <div className="ord"><span>A pagar</span><b>{fmt(pl.preco * (pl.periodo > 1 ? 1 : Number(mesesP) || 1))}</b></div>}
        <button className="btn btn-p" disabled={!pl} onClick={solicitar}>Já paguei, gerar código</button>
      </>}
      {plano.expirado || plano.id === 'free' ? null : <small>Plano atual: {plano.nome}{plano.expira ? `, válido até ${new Date(plano.expira).toLocaleDateString('pt-PT')}` : ''}.</small>}</div>}

    <div data-s="rest" className="card noprint"><h3>Horário de pedidos</h3>
      {config.horarioFixo ? <p>Das {config.horario[0]}h às {config.horario[1]}h (fixo neste plano). Fora deste horário o menu fica visível, mas não aceita pedidos.</p> : <>
        <p>Máximo de {config.horasMax} horas por dia, no fuso do restaurante.</p>
        <div className="hrs-sel">
          <label className="fld">Abre às<select value={hr.a} onChange={(e) => setHr({ ...hr, a: e.target.value })}>{Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}</select></label>
          <label className="fld">Fecha às<select value={hr.f} onChange={(e) => setHr({ ...hr, f: e.target.value })}>{Array.from({ length: 24 }, (_, h) => <option key={h + 1} value={h + 1}>{String(h + 1).padStart(2, '0')}:00</option>)}</select></label>
        </div>
        <small>{Number(hr.a) === 0 && Number(hr.f) === 24 ? 'Aberto 24 horas por dia.' : `Aberto ${((Number(hr.f) - Number(hr.a)) + 24) % 24 || 24} horas por dia.`}</small>
        <button className="btn btn-g btn-sm" onClick={() => guardar({ kind: 'loja', horaAbre: Number(hr.a), horaFecha: Number(hr.f) }, 'Horário guardado.')}>Guardar horário</button></>}
      {plano.pausa && <div className="ord" style={{ marginTop: 12 }}><span>Pausar pedidos</span><button className={`sw${config.pausado ? ' on' : ''}`} role="switch" aria-checked={config.pausado} aria-label="Pausar pedidos" onClick={() => acao({ kind: 'loja', pausado: !config.pausado })} /></div>}</div>

    <div data-s="rest" className="card noprint"><h3>Dados do restaurante</h3>
      <label className="fld">Nome<input value={nome} maxLength={60} onChange={(e) => setNome(e.target.value)} /></label>
      <label className="fld">Fuso horário<select value={tz} onChange={(e) => setTz(e.target.value)}>{fusos.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
      <small>O fuso define quando começa o «hoje» e o horário de pedidos.</small>
      <button className="btn btn-g btn-sm" style={{ marginTop: 10 }} disabled={!nome.trim() || (nome === user.restaurante && tz === config.tz)} onClick={async () => { const r = await guardar({ kind: 'restaurante', restaurante: nome, tz }, 'Dados guardados.'); if (r.ok) location.reload(); }}>Guardar</button></div>

    <div data-s="rest" className="card"><h3>QR Code único</h3><p>Um só QR para todo o restaurante. O cliente escolhe o seu número ao abrir o cardápio.</p>
      {origin && <QR value={link} size={200} />}<input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Ligação do cardápio" />
      <button className="btn btn-g btn-sm noprint" style={{ marginTop: 10 }} onClick={() => window.print()}>Imprimir</button></div>

    <div data-s="rest" className="card noprint"><h3>Números dos clientes</h3><p>Quantos números (mesas ou fichas) o cliente pode escolher, de 1 a 100.</p>
      <input key={config.maxNumeros} type="number" min="1" max="100" defaultValue={config.maxNumeros} aria-label="Quantidade de números" onBlur={async (e) => { const v = Number(e.target.value); if (v !== config.maxNumeros) { const r = await acao({ kind: 'config', maxNumeros: v }); if (!r.ok) e.target.value = config.maxNumeros; } }} /></div>

    <div data-s="seg" className="card noprint"><h3>Acesso da cozinha</h3>
      {plano.cozinha ? <>
        <p>A cozinha entra em <b>{origin}/cozinha/entrar</b> com o email da conta e um PIN. Só vê e avança pedidos.</p>
        <label className="fld">{config.pinCozinha ? 'Novo PIN (4 a 8 números)' : 'PIN (4 a 8 números)'}<input value={pin} inputMode="numeric" pattern="[0-9]{4,8}" maxLength={8} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} autoComplete="off" /></label>
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn btn-g btn-sm" disabled={pin.length < 4} onClick={async () => { const r = await guardar({ kind: 'cozinha', pin }, 'PIN da cozinha guardado.'); if (r.ok) setPin(''); }}>Guardar PIN</button>
          {config.pinCozinha && <button className="btn btn-g btn-sm" onClick={() => guardar({ kind: 'cozinha', pin: '' }, 'Acesso da cozinha desativado.')}>Desativar</button>}</div></>
        : <p>O acesso separado da cozinha está nos planos pagos.</p>}</div>

    <form data-s="seg" className="card noprint" onSubmit={senha}><h3>Palavra-passe</h3>
      <label className="fld">Atual<input type="password" autoComplete="current-password" value={sn.atual} onChange={(e) => setSn({ ...sn, atual: e.target.value })} required /></label>
      <label className="fld">Nova (mínimo 8)<input type="password" autoComplete="new-password" minLength={8} value={sn.nova} onChange={(e) => setSn({ ...sn, nova: e.target.value })} required /></label>
      <button className="btn btn-g btn-sm" style={{ marginTop: 10 }}>Alterar palavra-passe</button></form>
  </div>;
}
