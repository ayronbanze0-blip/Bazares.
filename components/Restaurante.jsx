'use client';
import { useEffect, useState } from 'react';
import QR from './QR';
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

const FUSOS = [['Africa/Maputo', 'Moçambique (Maputo)'], ['Africa/Johannesburg', 'África do Sul'], ['Africa/Luanda', 'Angola'], ['Europe/Lisbon', 'Portugal'], ['UTC', 'UTC']];

export default function Restaurante({ db, user, origin, acao, avisar, load }) {
  const { plano, config } = db;
  const [hr, setHr] = useState({ a: config.horario[0], f: config.horario[1] });
  const [nome, setNome] = useState(user.restaurante);
  const [tz, setTz] = useState(config.tz);
  const [pin, setPin] = useState('');
  const [sn, setSn] = useState({ atual: '', nova: '' });
  const [planos, setPlanos] = useState([]);
  const [info, setInfo] = useState(null);
  const [escolhido, setEscolhido] = useState('');
  const [sel, setSel] = useState('');
  const [mesesP, setMesesP] = useState(1);
  const [ref, setRef] = useState('');
  const link = `${origin}/cardapio?id=${user.id}`;

  useEffect(() => {
    let esc = ''; try { esc = localStorage.getItem('doi.plano') || ''; } catch {}
    setEscolhido(esc);
    api('/planos').then((r) => { if (!r.ok) return; const pagos = r.data.planos.filter((p) => p.preco > 0); setInfo(r.data); setPlanos(pagos); setSel((pagos.find((p) => esc && p.nome.toLowerCase().includes(esc.toLowerCase())) || pagos[0])?.id || ''); });
  }, []);
  useEffect(() => { setHr({ a: config.horario[0], f: config.horario[1] }); }, [config.horario]);

  const guardar = async (body, ok) => { const r = await acao(body); if (r.ok) avisar(ok, true); return r; };
  async function senha(e) {
    e.preventDefault();
    const r = await api('/auth/senha', { method: 'POST', body: sn });
    if (r.ok) { setSn({ atual: '', nova: '' }); avisar('Palavra-passe alterada.', true); } else avisar(msgErro(r));
  }
  const pl = planos.find((p) => p.id === sel);
  const zap = pl && wa(`Olá! Já paguei o plano ${pl.nome} (${Number(mesesP) || 1} ${Number(mesesP) === 1 ? 'mês' : 'meses'}, ${fmt(pl.preco * (Number(mesesP) || 1))}) para o número ${info?.pagamento?.numero || PAGAMENTO}. Restaurante: ${user.restaurante}. Email: ${user.email}.${ref ? ` Referência: ${ref}.` : ''}`);
  async function solicitar() {
    const r = await api('/painel/plano/solicitar', { method: 'POST', body: { plano: sel, meses: Number(mesesP) || 1, referencia: ref } });
    if (r.ok) { avisar('Pedido enviado. Envia também a confirmação ao suporte pelo WhatsApp.', true); setRef(''); load(); } else avisar(msgErro(r));
  }
  const fusos = FUSOS.some(([v]) => v === config.tz) ? FUSOS : [[config.tz, config.tz], ...FUSOS];

  return <div className="rest">
    <h2>Restaurante</h2>

    <div className="card noprint"><h3>{plano.nome}{plano.expira && <small> · {plano.expirado ? 'expirou' : 'válido até'} {new Date(plano.expira).toLocaleDateString('pt-PT')}</small>}</h3>
      <p>Utilização do plano</p>
      <Uso nome="Pedidos hoje" u={plano.uso.pedidos} /><Uso nome="Produtos ativos" u={plano.uso.produtos} /><Uso nome="Categorias" u={plano.uso.categorias} /></div>

    {planos.length > 0 && <div className="card noprint"><h3>Mudar de plano</h3>
      {config.solicitacao ? <p className="msg ok" role="status">Pedido enviado: plano {config.solicitacao.plano} ({config.solicitacao.meses} {config.solicitacao.meses === 1 ? 'mês' : 'meses'}). O suporte confirma o pagamento e ativa a tua conta.</p> : <>
        <ol className="passos">
          <li>Escolhe o plano e paga para o número <b>{info?.pagamento?.numero || PAGAMENTO}</b>.</li>
          <li>Envia a confirmação do pagamento ao suporte.</li>
          <li>Ativamos o plano assim que confirmarmos.</li>
        </ol>
        {escolhido && <small>Escolheste o plano {escolhido} ao criar a conta.</small>}
        <div className="g2">
          <label className="fld">Plano<select value={sel} onChange={(e) => setSel(e.target.value)}>{planos.map((p) => <option key={p.id} value={p.id}>{p.nome} · {fmt(p.preco)}/mês</option>)}</select></label>
          <label className="fld">Meses<input type="number" min="1" max="12" value={mesesP} onChange={(e) => setMesesP(e.target.value)} /></label>
        </div>
        {pl && <div className="ord"><span>A pagar</span><b>{fmt(pl.preco * (Number(mesesP) || 1))}</b></div>}
        <label className="fld">Referência do pagamento (opcional)<input maxLength={80} value={ref} onChange={(e) => setRef(e.target.value)} placeholder="ID da transação" /></label>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <button className="btn btn-p btn-sm" disabled={!pl} onClick={solicitar}>Já paguei</button>
          {zap && <a className="btn btn-g btn-sm" href={zap} target="_blank" rel="noopener noreferrer">Enviar confirmação no WhatsApp</a>}
        </div></>}
      {plano.expirado || plano.id === 'free' ? null : <small>Plano atual: {plano.nome}{plano.expira ? `, válido até ${new Date(plano.expira).toLocaleDateString('pt-PT')}` : ''}.</small>}</div>}

    <div className="card noprint"><h3>Horário de pedidos</h3>
      {config.horarioFixo ? <p>Das {config.horario[0]}h às {config.horario[1]}h (fixo neste plano). Fora deste horário o menu fica visível, mas não aceita pedidos.</p> : <>
        <p>Máximo de {config.horasMax} horas por dia, no fuso do restaurante.</p>
        <div className="g2"><label className="fld">Abre (h)<input type="number" min="0" max="23" value={hr.a} onChange={(e) => setHr({ ...hr, a: e.target.value })} /></label><label className="fld">Fecha (h)<input type="number" min="1" max="24" value={hr.f} onChange={(e) => setHr({ ...hr, f: e.target.value })} /></label></div>
        <button className="btn btn-g btn-sm" style={{ marginTop: 10 }} onClick={() => guardar({ kind: 'loja', horaAbre: Number(hr.a), horaFecha: Number(hr.f) }, 'Horário guardado.')}>Guardar horário</button></>}
      {plano.pausa && <div className="ord" style={{ marginTop: 12 }}><span>Pausar pedidos</span><button className={`sw${config.pausado ? ' on' : ''}`} role="switch" aria-checked={config.pausado} aria-label="Pausar pedidos" onClick={() => acao({ kind: 'loja', pausado: !config.pausado })} /></div>}</div>

    <div className="card noprint"><h3>Dados do restaurante</h3>
      <label className="fld">Nome<input value={nome} maxLength={60} onChange={(e) => setNome(e.target.value)} /></label>
      <label className="fld">Fuso horário<select value={tz} onChange={(e) => setTz(e.target.value)}>{fusos.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
      <small>O fuso define quando começa o «hoje» e o horário de pedidos.</small>
      <button className="btn btn-g btn-sm" style={{ marginTop: 10 }} disabled={!nome.trim() || (nome === user.restaurante && tz === config.tz)} onClick={async () => { const r = await guardar({ kind: 'restaurante', restaurante: nome, tz }, 'Dados guardados.'); if (r.ok) location.reload(); }}>Guardar</button></div>

    <div className="card"><h3>QR Code único</h3><p>Um só QR para todo o restaurante. O cliente escolhe o seu número ao abrir o cardápio.</p>
      {origin && <QR value={link} size={200} />}<input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Ligação do cardápio" />
      <button className="btn btn-g btn-sm noprint" style={{ marginTop: 10 }} onClick={() => window.print()}>Imprimir</button></div>

    <div className="card noprint"><h3>Números dos clientes</h3><p>Quantos números (mesas ou fichas) o cliente pode escolher, de 1 a 100.</p>
      <input key={config.maxNumeros} type="number" min="1" max="100" defaultValue={config.maxNumeros} aria-label="Quantidade de números" onBlur={async (e) => { const v = Number(e.target.value); if (v !== config.maxNumeros) { const r = await acao({ kind: 'config', maxNumeros: v }); if (!r.ok) e.target.value = config.maxNumeros; } }} /></div>

    <div className="card noprint"><h3>Acesso da cozinha</h3>
      {plano.cozinha ? <>
        <p>A cozinha entra em <b>{origin}/cozinha/entrar</b> com o email da conta e um PIN. Só vê e avança pedidos.</p>
        <label className="fld">{config.pinCozinha ? 'Novo PIN (4 a 8 números)' : 'PIN (4 a 8 números)'}<input value={pin} inputMode="numeric" pattern="[0-9]{4,8}" maxLength={8} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} autoComplete="off" /></label>
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn btn-g btn-sm" disabled={pin.length < 4} onClick={async () => { const r = await guardar({ kind: 'cozinha', pin }, 'PIN da cozinha guardado.'); if (r.ok) setPin(''); }}>Guardar PIN</button>
          {config.pinCozinha && <button className="btn btn-g btn-sm" onClick={() => guardar({ kind: 'cozinha', pin: '' }, 'Acesso da cozinha desativado.')}>Desativar</button>}</div></>
        : <p>O acesso separado da cozinha está nos planos pagos.</p>}</div>

    <form className="card noprint" onSubmit={senha}><h3>Palavra-passe</h3>
      <label className="fld">Atual<input type="password" autoComplete="current-password" value={sn.atual} onChange={(e) => setSn({ ...sn, atual: e.target.value })} required /></label>
      <label className="fld">Nova (mínimo 8)<input type="password" autoComplete="new-password" minLength={8} value={sn.nova} onChange={(e) => setSn({ ...sn, nova: e.target.value })} required /></label>
      <button className="btn btn-g btn-sm" style={{ marginTop: 10 }}>Alterar palavra-passe</button></form>
  </div>;
}
