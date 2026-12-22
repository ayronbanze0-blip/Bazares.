'use client';
import Ico from './Ico';
import HojeGraf from './HojeGraf';
import { wa } from '@/lib/config';
import { fmt, ativo } from '@/lib/format';
import { EST, NEXT, numPedido } from '@/lib/pedidos';
import { BentoGrid, Button, Card, InfoCard, MetricCard, QuickAction } from './kit';

// Resumo do dia, atalhos e o que falta configurar.
export default function Inicio({ db, user, origin, ir, avisar, avancar }) {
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
    <header className="ola"><h2>{hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'}, {String(user.nome || '').split(' ')[0]}</h2>
      <p>{new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })}</p></header>
    <BentoGrid>
      <MetricCard className="k-span-2" tone="dark" label="Hoje" valor={`${db.plano.uso.pedidos.v} pedidos`} hint={`${emCurso} em curso`} icon="receipt" onClick={() => ir('pedidos')} />
      <MetricCard label="Receita" valor={fmt(db.dia?.receita || 0)} icon="chart" onClick={() => ir('stats')} />
      <MetricCard label="Clientes" valor={db.dia?.clientes || 0} icon="user" onClick={() => ir('stats')} />
    </BentoGrid>
    {db.pedidos.some(ativo) && <Card><div className="ord"><h3>Agora na cozinha</h3><Button variant="outline" size="sm" onClick={() => ir('pedidos')}>Ver todos</Button></div>
      {db.pedidos.filter(ativo).slice(0, 3).map((p) => <div className="fila" key={p.id}><div><b>#{numPedido(p)} · Nº {p.mesa}</b><small>{EST[p.estado]} · {fmt(p.total)}</small></div><Button size="sm" onClick={() => avancar(p)}>{NEXT[p.estado]}</Button></div>)}</Card>}
    {!['nao', 'basicas'].includes(db.plano.estatisticas) && <HojeGraf pedidos={db.pedidos.filter((p) => p.estado !== 'cancelado' && new Date(p.createdAt) >= new Date(db.config.inicioHoje))} />}
    <div className="k-qa-grid">
      <QuickAction href={link} target="_blank" rel="noopener noreferrer" icon="book" label="Ver Cardápio" tone="brand" />
      {[['menu', 'sliders', 'Editar Menu'], ['restaurante:rest', 'clock', 'Horário e QR'], ['restaurante:perfil', 'store', 'Configurações']].map(([t, i, n]) => <QuickAction key={n} icon={i} label={n} onClick={() => ir(t)} />)}
    </div>
    {(() => { // estado real da loja (antes dizia sempre «Tudo a funcionar bem»)
      const motivo = db.plano.expirado ? 'A subscrição expirou: a loja não aceita pedidos. Renova em Perfil › Plano.' : db.loja?.fechada;
      return motivo
        ? <InfoCard tone="warn" icon="clock" titulo="Loja fechada para pedidos">{motivo}</InfoCard>
        : <InfoCard tone="ok" titulo="Tudo a funcionar bem!">O teu restaurante está online e a aceitar pedidos.</InfoCard>;
    })()}
    <Card className="partilha"><h3>O teu cardápio</h3>
      <p>Partilha o link ou imprime o QR Code.</p>
      <div className="atalhos">
        <Button size="sm"  href={`https://wa.me/?text=${encodeURIComponent(`Vê o cardápio de ${user.restaurante} e faz o teu pedido: ${link}`)}`} target="_blank" rel="noopener noreferrer">Partilhar no WhatsApp</Button>
        <Button variant="outline" size="sm"  onClick={() => navigator.clipboard?.writeText(link).then(() => avisar('Link copiado.', true))}>Copiar link</Button>
      </div></Card>
    {feitos < passos.length && <Card><h3>Começa em força · {feitos} de {passos.length}</h3>
      {passos.map(([t, ok, para]) => <button key={t} className={`passo${ok ? ' ok' : ''}`} onClick={() => ir(para)}><i>{ok && <Ico n="check" s={14} />}</i>{t}</button>)}</Card>}
    <a className="lnk" href={wa('Olá, preciso de ajuda com o doI.')} target="_blank" rel="noopener noreferrer">Precisas de ajuda? Fala connosco</a>
  </>;
}
