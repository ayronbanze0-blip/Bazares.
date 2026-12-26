'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Ico from '../Ico';
import { cx, Badge, Button, Stepper } from './controls';
import { fmt } from '@/lib/format';

// Família de cartões do DOI. Cada um tem um papel; não usar cartões onde uma linha simples chega.

// Base: tone = default | muted | dark · pad = sm | md | lg.
export function Card({ as: T = 'div', tone = 'default', pad = 'md', className, children, ...r }) {
  return <T className={cx('k-card', `k-card--${tone}`, `k-card--p-${pad}`, className)} {...r}>{children}</T>;
}

/* ---------- Bento ---------- */
// Grelha assimétrica: 2 colunas no telemóvel, 4 no computador. `span`/`rows` nos itens.
export function BentoGrid({ children, className }) { return <div className={cx('k-bento', className)}>{children}</div>; }
export function BentoItem({ span = 1, rows = 1, tone, pad, className, children, ...r }) {
  return <Card tone={tone} pad={pad} className={cx('k-bento__i', `k-span-${span}`, rows > 1 && `k-rows-${rows}`, className)} {...r}>{children}</Card>;
}

/* ---------- Métrica ---------- */
// Pequena série opcional (só quando ajuda a ler a tendência).
function Spark({ serie }) {
  if (!serie || serie.length < 2) return null;
  const max = Math.max(...serie), min = Math.min(...serie), d = max - min || 1;
  const pts = serie.map((v, i) => `${(i / (serie.length - 1)) * 100},${26 - ((v - min) / d) * 22}`).join(' ');
  return <svg className="k-spark" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><polyline points={pts} /></svg>;
}

// `delta`: variação em % (positivo = sobe). `tone="dark"` destaca a métrica principal.
export function MetricCard({ label, valor, delta, hint, icon, serie, tone = 'default', onClick, className }) {
  const sobe = delta > 0, cai = delta < 0;
  return (
    <Card as={onClick ? 'button' : 'div'} type={onClick ? 'button' : undefined} onClick={onClick} tone={tone} pad="md" className={cx('k-metric', onClick && 'k-metric--btn', className)}>
      <div className="k-metric__h"><span className="k-metric__l">{label}</span>{icon && <span className="k-metric__i"><Ico n={icon} s={16} /></span>}</div>
      <b className="k-metric__v">{valor}</b>
      <div className="k-metric__f">
        {delta != null && <span className={cx('k-delta', sobe && 'up', cai && 'down')}><Ico n={cai ? 'down' : 'trend'} s={14} />{Math.abs(delta)}%</span>}
        {hint && <small>{hint}</small>}
      </div>
      <Spark serie={serie} />
    </Card>
  );
}

/* ---------- Interativo ---------- */
// Cartão clicável: `href` (navegação) ou `onClick` (ação). Levanta ao passar, afunda ao premir.
export function InteractiveCard({ href, onClick, icon, titulo, texto, badge, seta = true, className, children, ...r }) {
  const interior = children || <>
    {icon && <span className="k-ic__i"><Ico n={icon} s={20} /></span>}
    <span className="k-ic__t"><b>{titulo}</b>{texto && <small>{texto}</small>}</span>
    {badge != null && <Badge tone="brand">{badge}</Badge>}
    {seta && <Ico n="chevron" s={18} />}
  </>;
  const cls = cx('k-card k-card--p-md k-ic', className);
  return href ? <Link href={href} className={cls} {...r}>{interior}</Link> : <button type="button" className={cls} onClick={onClick} {...r}>{interior}</button>;
}

/* ---------- Atalho rápido ---------- */
export function QuickAction({ icon, label, onClick, href, badge, tone = 'default', className, ...r }) {
  const interior = <>
    <span className="k-qa__i"><Ico n={icon} s={22} />{badge > 0 && <i className="k-qa__n">{badge}</i>}</span>
    <span className="k-qa__l">{label}</span>
  </>;
  const cls = cx('k-qa', tone === 'brand' && 'k-qa--brand', className);
  return href ? <Link href={href} className={cls} {...r}>{interior}</Link> : <button type="button" className={cls} onClick={onClick} {...r}>{interior}</button>;
}

/* ---------- Produto premium (cardápio) ---------- */
// Preço sempre visível. Sem `onAdd` = só leitura. `personalizavel` mostra o botão "Personalizar".
// `qty` + `onQty` trocam o botão + pelo seletor de quantidade.
export function ProductCard({ nome, descricao, preco, img, visual, destaque, esgotado, personalizavel, qty = 0, onQty, onAdd, onOpen, className, fav, onFav }) {
  const [falhou, setFalhou] = useState(false);
  return (
    <article className={cx('k-prod', esgotado && 'is-off', className)}>
      {onFav && <button type="button" aria-pressed={fav} aria-label={`Favorito: ${nome}`} onClick={onFav} className="k-fav">
        <svg viewBox="0 0 24 24" width="20" height="20" fill={fav ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z" /></svg></button>}
      <button type="button" className="k-prod__main" onClick={onOpen} disabled={!onOpen} aria-label={onOpen ? `Ver ${nome}` : undefined}>
        <span className="k-prod__img">
          {img && !falhou
            ? <img src={img} alt="" loading="lazy" decoding="async" onError={() => setFalhou(true)} />
            : visual ? <span className="k-prod__viz" aria-hidden="true">{visual}</span>
            : <span className="k-prod__ph"><Ico n="image" s={26} /></span>}
          {destaque && <Badge tone="dark" className="k-prod__tag">{destaque}</Badge>}
        </span>
        <span className="k-prod__t">
          <b>{nome}</b>
          {descricao && <small>{descricao}</small>}
        </span>
      </button>
      <div className="k-prod__f">
        <span className="k-prod__p">{fmt(preco)}</span>
        {esgotado ? <Badge tone="warn">Esgotado</Badge>
          : qty > 0 && onQty ? <Stepper value={qty} onChange={onQty} min={0} max={10} remover size="sm" label={`Quantidade de ${nome}`} />
          : onAdd && (personalizavel
            ? <Button size="sm" variant="primary" icon="sliders" onClick={onAdd}>Personalizar</Button>
            : <Button size="sm" variant="primary" icon="plus" onClick={onAdd} aria-label={`Adicionar ${nome}`}>Adicionar</Button>)}
      </div>
    </article>
  );
}

/* ---------- Pedido (cozinha e painel) ---------- */
const ESTADOS = {
  recebido: { tone: 'brand', nome: 'Novo' },
  novo: { tone: 'brand', nome: 'Novo' },
  preparar: { tone: 'warn', nome: 'A preparar' },
  preparacao: { tone: 'warn', nome: 'A preparar' },
  pronto: { tone: 'ok', nome: 'Pronto' },
  entregue: { tone: 'neutral', nome: 'Entregue' },
  cancelado: { tone: 'neutral', nome: 'Cancelado' },
};
function useAgora(ms = 30000) {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setT(Date.now()), ms); return () => clearInterval(id); }, [ms]);
  return t;
}

// `criadoEm` alimenta o temporizador (fica âmbar a `aviso` min e vermelho a `limite` min).
// `acoes`: nós React (botões grandes) mostrados no rodapé.
export function OrderCard({ numero, mesa, itens = [], estado = 'recebido', criadoEm, nota, aviso = 10, limite = 20, acoes, extra, corpo, total, hora, atrasoMin, grande = false, className }) {
  const e = ESTADOS[estado] || ESTADOS.recebido;
  const agora = useAgora();
  const min = criadoEm ? Math.max(0, Math.floor((agora - new Date(criadoEm)) / 6e4)) : null;
  const ativo = ['recebido', 'novo', 'preparar', 'preparacao'].includes(estado);
  const lim = atrasoMin ?? limite;
  const atraso = ativo && min != null ? (min >= lim ? 'late' : min >= Math.min(aviso, lim) ? 'warn' : '') : '';
  return (
    <article className={cx('k-ord', `k-ord--${estado}`, grande && 'k-ord--xl', atraso && `is-${atraso}`, className)} aria-label={`Pedido ${numero}`}>
      <header className="k-ord__h">
        <b className="k-ord__n">#{numero}</b>
        {mesa != null && <span className="k-ord__m">Nº {mesa}</span>}
        <Badge tone={e.tone} dot={estado === 'recebido' || estado === 'novo'}>{e.nome}</Badge>
        {hora && <small className="k-ord__hr">{hora}</small>}
        {min != null && ativo && <span className="k-ord__t" suppressHydrationWarning><Ico n="clock" s={14} />{min} min</span>}
        {total != null && <b className="k-ord__tot">{fmt(total)}</b>}
      </header>
      {corpo || <div className="k-ord__c">{extra}<ul className="k-ord__l">{itens.map((i, k) => <li key={k}><b>{i.qty}×</b> {i.nome}{i.mods?.length > 0 && <small>{i.mods.join(' · ')}</small>}</li>)}</ul></div>}
      {nota && <p className="k-ord__nota">{nota}</p>}
      {acoes && <footer className="k-ord__f">{acoes}</footer>}
    </article>
  );
}

/* ---------- Plano ---------- */
export function PricingCard({ nome, descricao, preco, periodo = '/mês', itens = [], destaque = false, atual = false, cta = 'Escolher', onSelect, href, className }) {
  return (
    <Card tone={destaque ? 'dark' : 'default'} pad="lg" className={cx('k-price', destaque && 'is-hot', className)}>
      <div className="k-price__h"><h3>{nome}</h3>{destaque && <Badge tone="brand">Mais escolhido</Badge>}{atual && <Badge tone="ok">Plano atual</Badge>}</div>
      {descricao && <p className="k-price__d">{descricao}</p>}
      <p className="k-price__v"><b>{fmt(preco)}</b><small>{periodo}</small></p>
      <ul className="k-price__l">{itens.map((t) => <li key={t}><Ico n="check" s={16} />{t}</li>)}</ul>
      <Button variant={destaque ? 'primary' : 'outline'} block disabled={atual} onClick={onSelect} href={atual ? undefined : href}>{atual ? 'Em utilização' : cta}</Button>
    </Card>
  );
}

/* ---------- Informação ---------- */
// tone: info | ok | warn | erro. `acao`: botão ou ligação opcional.
const ICO_INFO = { info: 'info', ok: 'check', warn: 'alert', erro: 'alert' };
export function InfoCard({ tone = 'info', icon, titulo, children, acao, className, ...r }) {
  return (
    <aside className={cx('k-info', `k-info--${tone}`, className)} role={tone === 'erro' ? 'alert' : 'status'} {...r}>
      <span className="k-info__i"><Ico n={icon || ICO_INFO[tone]} s={18} /></span>
      <div className="k-info__t">{titulo && <b>{titulo}</b>}{children && <div className="k-info__p">{children}</div>}</div>
      {acao}
    </aside>
  );
}
