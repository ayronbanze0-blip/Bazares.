'use client';
import { useEffect, useState } from 'react';
import Ico from './Ico';
import QR from './QR';
import Marca from './Marca';
import { api, msgErro } from '@/lib/api';
import { PAGAMENTO, wa } from '@/lib/config';
import { fmt } from '@/lib/format';
import { Button, Card, Input, Selector, Toggle } from './kit';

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
// Cabeçalho comum dos cartões de definições: ícone, título e uma linha de contexto.
const Cab = ({ i, t, d }) => <header className="cab"><span><Ico n={i} s={18} /></span><div><h3>{t}</h3>{d && <p>{d}</p>}</div></header>;
function Comparar({ planos, atual }) {
  return <div className="cmp">{planos.map((p) => <details key={p.id} open={p.id === atual || p.id === 'anual'} className={p.id === 'anual' ? 'top-p' : ''}>
    <summary><b>{p.nome}{p.id === atual && <span className="badge">Atual</span>}</b><span>{p.preco ? `${fmt(p.preco)}/${p.periodo > 1 ? 'ano' : 'mês'}` : 'Grátis'}</span></summary>
    {LINHAS.map(([n, k]) => <div className="ord" key={k}><span>{n}</span><b>{valor(p[k])}</b></div>)}</details>)}</div>;
}

const SECCOES = [['perfil', 'user', 'Perfil e aparência', 'Nome, logótipo e capa'], ['rest', 'store', 'Restaurante', 'Horário, QR Code e mesas'], ['plano', 'box', 'Plano', ''], ['seg', 'sliders', 'Segurança', 'Cozinha e palavra-passe']];
const FUSOS = [['Africa/Maputo', 'Moçambique (Maputo)'], ['Africa/Johannesburg', 'África do Sul'], ['Africa/Luanda', 'Angola'], ['Europe/Lisbon', 'Portugal'], ['UTC', 'UTC']];

export default function Restaurante({ db, user, origin, acao, avisar, load, sec0 = '' }) {
  const { plano, config } = db;
  const [hr, setHr] = useState({ a: config.horario[0], f: config.horario[1] });
  const [nome, setNome] = useState(user.restaurante);
  const [tz, setTz] = useState(config.tz);
  const [pin, setPin] = useState('');
  const [sec, setSec] = useState(['perfil', 'rest', 'plano', 'seg'].includes(sec0) ? sec0 : '');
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
  useEffect(() => { setHr({ a: config.horario[0], f: config.horario[1] }); }, [config.horario[0], config.horario[1]]); // eslint-disable-line react-hooks/exhaustive-deps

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
    {!sec ? <>
      <h2>Definições</h2>
      <p className="def-sub">{user.restaurante} · {user.email}</p>
      <nav className="def-lista" aria-label="Secções">{SECCOES.map(([id, i, n, d]) => <button type="button" key={id} onClick={() => { setSec(id); window.scrollTo(0, 0); }}>
        <span><Ico n={i} s={20} /></span><div><b>{n}</b><small>{id === 'plano' ? `Plano atual: ${plano.nome}` : d}</small></div><Ico n="chevron" s={18} /></button>)}</nav>
    </> : <header className="def-topo noprint"><button type="button" onClick={() => setSec('')} aria-label="Voltar às definições"><Ico n="back" s={20} /></button><h2>{SECCOES.find((x) => x[0] === sec)[2]}</h2></header>}
    <form className="k-card k-card--default k-card--p-md noprint" data-s="perfil" onSubmit={perfil}><Cab i="user" t="O teu perfil" d="Nome e conta de acesso" />
      <small>{user.email}</small>
      <Input label="O teu nome" required minLength={2} maxLength={60} value={pf.nome} onChange={(e) => setPf({ ...pf, nome: e.target.value })} />
      <Input label="Nome do restaurante" required minLength={2} maxLength={60} value={pf.restaurante} onChange={(e) => setPf({ ...pf, restaurante: e.target.value })} />
      <Button type="submit" >Guardar perfil</Button></form>
    <Card  className="noprint" data-s="perfil"><Cab i="image" t="Aparência do cardápio" d="Logótipo, capa e cores" /><Marca avisar={avisar} onMudou={load} nome={user.restaurante} /></Card>
    {falhou && <Card  className="noprint" data-s="plano" role="alert"><h3>Mudar de plano</h3>
      <p>Não foi possível carregar os pacotes. Verifica a internet e tenta de novo.</p>
      <Button  onClick={() => carregarPlanos(escolhido)}>Tentar de novo</Button>
      {wa('Olá! Quero mudar de plano no doI.') && <Button variant="outline"  href={wa('Olá! Quero mudar de plano no doI.')} target="_blank" rel="noopener noreferrer">Pedir a mudança por WhatsApp</Button>}</Card>}
    {!info && !falhou && <Card  className="noprint" data-s="plano"><h3>Mudar de plano</h3><p>A carregar os pacotes…</p></Card>}
    {info && <Card  className="noprint" data-s="plano"><Cab i="box" t="Compara os pacotes" d="" /><Comparar planos={info.planos} atual={plano.id} /></Card>}

    <Card data-s="plano"  className="noprint"><h3>{plano.nome}{plano.expira && <small> · {plano.expirado ? 'expirou' : 'válido até'} {new Date(plano.expira).toLocaleDateString('pt-PT')}</small>}</h3>
      <p>Utilização do plano</p>
      <Uso nome="Pedidos hoje" u={plano.uso.pedidos} /><Uso nome="Produtos ativos" u={plano.uso.produtos} /><Uso nome="Categorias" u={plano.uso.categorias} /></Card>

    {planos.length > 0 && <Card data-s="plano"  className="noprint"><h3>Mudar de plano</h3>
      {sol ? <div className="codigo" role="status">
        <small>O teu código de identificação</small>
        <b>{sol.referencia}</b>
        <button className="lnk" onClick={() => navigator.clipboard?.writeText(sol.referencia).then(() => avisar('Código copiado.', true))}>Copiar código</button>
        <span className="badge">Pago, à espera da confirmação</span>
        <Button  href={zap} target="_blank" rel="noopener noreferrer">Enviar código no WhatsApp</Button>
        <small>Anexa o comprovativo na mesma conversa. O plano {sol.plano} é ativado depois da confirmação.</small>
      </div> : <>
        <ol className="passos">
          <li>Escolhe o pacote.</li>
          <li>Paga o valor para o número <b>{numero}</b>.</li>
          <li>Gera o teu código e envia-o com o comprovativo.</li>
        </ol>
        {escolhido && <small>Escolheste o plano {escolhido} ao criar a conta.</small>}
        <div className="g2">
          <Selector label="Pacote" value={sel} onChange={(e) => setSel(e.target.value)}>{planos.map((p) => <option key={p.id} value={p.id}>{p.nome} · {fmt(p.preco)}/{p.periodo > 1 ? 'ano' : 'mês'}</option>)}</Selector>
          {!(pl?.periodo > 1) && <Input label="Meses" type="number" min="1" max="12" value={mesesP} onChange={(e) => setMesesP(e.target.value)} />}
        </div>
        {pl && <div className="ord"><span>A pagar</span><b>{fmt(pl.preco * (pl.periodo > 1 ? 1 : Number(mesesP) || 1))}</b></div>}
        <Button  disabled={!pl} onClick={solicitar}>Já paguei, gerar código</Button>
      </>}
      {plano.expirado || plano.id === 'free' ? null : <small>Plano atual: {plano.nome}{plano.expira ? `, válido até ${new Date(plano.expira).toLocaleDateString('pt-PT')}` : ''}.</small>}</Card>}

    <Card data-s="rest"  className="noprint"><Cab i="clock" t="Horário de pedidos" d="Quando os clientes podem pedir" />
      {config.horarioFixo ? <p>Das {config.horario[0]}h às {config.horario[1]}h (fixo neste plano). Fora deste horário o menu fica visível, mas não aceita pedidos.</p> : <>
        <p>Máximo de {config.horasMax} horas por dia, no fuso do restaurante.</p>
        <div className="hrs-sel">
          <Selector label="Abre às" value={hr.a} onChange={(e) => setHr({ ...hr, a: e.target.value })}>{Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}</Selector>
          <Selector label="Fecha às" value={hr.f} onChange={(e) => setHr({ ...hr, f: e.target.value })}>{Array.from({ length: 24 }, (_, h) => <option key={h + 1} value={h + 1}>{String(h + 1).padStart(2, '0')}:00</option>)}</Selector>
        </div>
        <small>{Number(hr.a) === 0 && Number(hr.f) === 24 ? 'Aberto 24 horas por dia.' : `Aberto ${((Number(hr.f) - Number(hr.a)) + 24) % 24 || 24} horas por dia.`}</small>
        <Button variant="outline" size="sm"  onClick={() => guardar({ kind: 'loja', horaAbre: Number(hr.a), horaFecha: Number(hr.f) }, 'Horário guardado.')}>Guardar horário</Button></>}
      {plano.pausa && <div className="ord" style={{ marginTop: 12 }}><span>Pausar pedidos</span><Toggle checked={!!config.pausado} label="Pausar pedidos" onChange={() => acao({ kind: 'loja', pausado: !config.pausado })} /></div>}</Card>

    <Card data-s="rest"  className="noprint"><Cab i="store" t="Dados do restaurante" d="Nome e fuso horário" />
      <Input label="Nome" value={nome} maxLength={60} onChange={(e) => setNome(e.target.value)} />
      <Selector label="Fuso horário" value={tz} onChange={(e) => setTz(e.target.value)}>{fusos.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Selector>
      <small>O fuso define quando começa o «hoje» e o horário de pedidos.</small>
      <Button variant="outline" size="sm"  style={{ marginTop: 10 }} disabled={!nome.trim() || (nome === user.restaurante && tz === config.tz)} onClick={async () => { const r = await guardar({ kind: 'restaurante', restaurante: nome, tz }, 'Dados guardados.'); if (r.ok) location.reload(); }}>Guardar</Button></Card>

    <Card data-s="rest" ><Cab i="qr" t="QR Code único" d="Para imprimir e pôr nas mesas" /><p>Um só QR para todo o restaurante. O cliente escolhe o seu número ao abrir o cardápio.</p>
      {origin && <QR value={link} size={200} />}<Input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Ligação do cardápio" />
      <Button variant="outline" size="sm" className="noprint"  style={{ marginTop: 10 }} onClick={() => window.print()}>Imprimir</Button></Card>

    <Card data-s="rest"  className="noprint"><Cab i="table" t="Números dos clientes" d="Mesas ou fichas" /><p>Quantos números (mesas ou fichas) o cliente pode escolher, de 1 a 100.</p>
      <Input className="k-inline" key={config.maxNumeros} type="number" min="1" max="100" defaultValue={config.maxNumeros} aria-label="Quantidade de números" onBlur={async (e) => { const v = Number(e.target.value); if (v !== config.maxNumeros) { const r = await acao({ kind: 'config', maxNumeros: v }); if (!r.ok) e.target.value = config.maxNumeros; } }} /></Card>

    <Card data-s="seg"  className="noprint"><Cab i="chef" t="Acesso da cozinha" d="Entrada separada com PIN" />
      {plano.cozinha ? <>
        <p>A cozinha entra em <b>{origin}/cozinha/entrar</b> com o email da conta e um PIN. Só vê e avança pedidos.</p>
        <Input label={config.pinCozinha ? 'Novo PIN (4 a 8 números)' : 'PIN (4 a 8 números)'} value={pin} inputMode="numeric" pattern="[0-9]{4,8}" maxLength={8} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} autoComplete="off" />
        <div className="row" style={{ marginTop: 10 }}>
          <Button variant="outline" size="sm"  disabled={pin.length < 4} onClick={async () => { const r = await guardar({ kind: 'cozinha', pin }, 'PIN da cozinha guardado.'); if (r.ok) setPin(''); }}>Guardar PIN</Button>
          {config.pinCozinha && <Button variant="outline" size="sm"  onClick={() => guardar({ kind: 'cozinha', pin: '' }, 'Acesso da cozinha desativado.')}>Desativar</Button>}</div></>
        : <p>O acesso separado da cozinha está nos planos pagos.</p>}</Card>

    <form data-s="seg" className="k-card k-card--default k-card--p-md noprint" onSubmit={senha}><Cab i="sliders" t="Palavra-passe" d="Segurança da conta" />
      <Input label="Atual" type="password" autoComplete="current-password" value={sn.atual} onChange={(e) => setSn({ ...sn, atual: e.target.value })} required />
      <Input label="Nova (mínimo 8)" type="password" autoComplete="new-password" minLength={8} value={sn.nova} onChange={(e) => setSn({ ...sn, nova: e.target.value })} required />
      <Button variant="outline" size="sm" type="submit"  style={{ marginTop: 10 }}>Alterar palavra-passe</Button></form>
  </div>;
}
