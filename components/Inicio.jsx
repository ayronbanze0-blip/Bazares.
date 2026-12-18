'use client';
import Ico from './Ico';
import { wa } from '@/lib/config';
import { fmt } from '@/lib/format';

// Resumo do dia, atalhos e o que falta configurar.
export default function Inicio({ db, user, origin, ir, avisar }) {
  const link = `${origin}/cardapio?id=${user.id}`;
  const emCurso = db.pedidos.filter((p) => !['entregue', 'cancelado'].includes(p.estado)).length;
  const ativos = db.produtos.filter((p) => p.ativo).length;
  const passos = [
    ['Adicionar o primeiro produto', db.produtos.length > 0, 'menu'],
    ['Pôr fotografia em todos os produtos', db.produtos.length > 0 && db.produtos.every((p) => p.foto), 'menu'],
    ['Receber o primeiro pedido (partilha o cardápio)', db.plano.uso.pedidos.v > 0 || db.pedidos.length > 0, 'restaurante:rest'],
  ];
  const feitos = passos.filter((p) => p[1]).length;
  const hora = new Date().getHours();
  return <>
    <h2>{hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'}, {String(user.nome || '').split(' ')[0]}</h2>
    <button className="hoje" onClick={() => ir('pedidos')}><Ico n="receipt" s={56} /><span><small>Hoje</small><b>{db.plano.uso.pedidos.v} pedidos</b><small>{emCurso} em curso</small></span><Ico n="chevron" s={20} /></button>
    <div className="tiles">
      <a href={link} target="_blank" rel="noopener noreferrer"><span className="ti"><Ico n="book" s={20} /></span>Ver Cardápio</a>
      {[['menu', 'sliders', 'Editar Menu'], ['restaurante:rest', 'clock', 'Horário e QR'], ['restaurante:perfil', 'store', 'Configurações']].map(([t, i, n]) => <button key={n} onClick={() => ir(t)}><span className="ti"><Ico n={i} s={20} /></span>{n}</button>)}
    </div>
    <div className="ord"><h3>Resumo do dia</h3><button className="lnk" onClick={() => ir('stats')}>Ver mais →</button></div>
    <div className="kpis inicio">{[['Pedidos', db.plano.uso.pedidos.v], ['Receita', fmt(db.dia?.receita || 0)], ['Clientes', db.dia?.clientes || 0]].map(([k, v]) =>
      <button className="kpi" key={k} onClick={() => ir('stats')}><small>{k}</small><b>{v}</b></button>)}</div>
    {(() => { // estado real da loja (antes dizia sempre «Tudo a funcionar bem»)
      const motivo = db.plano.expirado ? 'A subscrição expirou: a loja não aceita pedidos. Renova em Perfil › Plano.' : db.loja?.fechada;
      return motivo
        ? <p className="bem fecha" role="status"><Ico n="clock" s={22} /><span><b>Loja fechada para pedidos</b><small>{motivo}</small></span></p>
        : <p className="bem"><Ico n="check" s={22} /><span><b>Tudo a funcionar bem!</b><small>O teu restaurante está online e a aceitar pedidos.</small></span></p>;
    })()}
    <div className="card partilha"><h3>O teu cardápio</h3>
      <p>Partilha o link ou imprime o QR Code.</p>
      <div className="atalhos">
        <a className="btn btn-p btn-sm" href={`https://wa.me/?text=${encodeURIComponent(`Vê o cardápio de ${user.restaurante} e faz o teu pedido: ${link}`)}`} target="_blank" rel="noopener noreferrer">Partilhar no WhatsApp</a>
        <button className="btn btn-g btn-sm" onClick={() => navigator.clipboard?.writeText(link).then(() => avisar('Link copiado.', true))}>Copiar link</button>
      </div></div>
    {feitos < passos.length && <div className="card"><h3>Começa em força · {feitos} de {passos.length}</h3>
      {passos.map(([t, ok, para]) => <button key={t} className={`passo${ok ? ' ok' : ''}`} onClick={() => ir(para)}><i>{ok && <Ico n="check" s={14} />}</i>{t}</button>)}</div>}
    <a className="lnk" href={wa('Olá, preciso de ajuda com o doI.')} target="_blank" rel="noopener noreferrer">Precisas de ajuda? Fala connosco</a>
  </>;
}
