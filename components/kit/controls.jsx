'use client';
import { Children, useCallback, useEffect, useId, useRef, useState } from 'react';
import Ico from '../Ico';
import Link from 'next/link';
import { Modal } from './Modal';
import Toast from './Toast';

// Biblioteca de componentes do DOI — controlos, janelas, navegação e feedback.
// Todos usam os tokens de globals.css (cores, raios, sombras) e as classes `k-*` de kit.css.
// Sem dependências novas: React + o mesmo conjunto de ícones (Ico).

export const cx = (...a) => a.filter(Boolean).join(' ');
export { Toast };

/* ---------- Botões ---------- */
// variant: primary | dark | outline | ghost | danger · size: sm | md | lg
export function Button({ variant = 'primary', size = 'md', icon, iconRight, loading = false, block = false, className, children, disabled, type = 'button', href, ...r }) {
  const s = size === 'sm' ? 16 : 18;
  const cls = cx('k-btn', `k-btn--${variant}`, `k-btn--${size}`, block && 'k-btn--block', loading && 'is-loading', className);
  const interior = <>
    {loading ? <span className="k-spin" aria-hidden="true" /> : icon && <Ico n={icon} s={s} />}
    {children != null && <span className="k-btn__t">{children}</span>}
    {iconRight && !loading && <Ico n={iconRight} s={16} />}
  </>;
  // `href`: ligação com aspeto de botão (interna = Link do Next; externa ou com target = <a>).
  if (href) return /^\/(?!\/)/.test(href) && !r.target ? <Link href={href} className={cls} {...r}>{interior}</Link> : <a href={href} className={cls} {...r}>{interior}</a>;
  return <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...r}>{interior}</button>;
}

// Botão só com ícone (obrigatório `label` para leitores de ecrã). `badge` = contador.
export function IconButton({ icon, label, variant = 'outline', size = 'md', badge, className, ...r }) {
  return (
    <button type="button" className={cx('k-ib', `k-ib--${variant}`, `k-ib--${size}`, className)} aria-label={label} title={label} {...r}>
      <Ico n={icon} s={size === 'sm' ? 16 : 20} />
      {badge > 0 && <i className="k-ib__n">{badge > 99 ? '99+' : badge}</i>}
    </button>
  );
}

/* ---------- Campos ---------- */
function useIds(id, temTexto) {
  const auto = useId();
  const fid = id || auto;
  return [fid, temTexto ? `${fid}-d` : undefined];
}

// Input com rótulo, ícone, ajuda e erro. `right` = elemento à direita (ex.: botão de mostrar palavra-passe).
export function Input({ label, hint, erro, icon, right, className, id, ...r }) {
  const [fid, d] = useIds(id, hint || erro);
  return (
    <div className={cx('k-field', erro && 'has-erro', className)}>
      {label && <label htmlFor={fid} className="k-label">{label}</label>}
      <div className="k-input">
        {icon && <Ico n={icon} s={18} />}
        <input id={fid} aria-invalid={!!erro || undefined} aria-describedby={d} {...r} />
        {right}
      </div>
      {(erro || hint) && <p id={d} className={erro ? 'k-erro' : 'k-hint'} role={erro ? 'alert' : undefined}>{erro || hint}</p>}
    </div>
  );
}

// Caixa de seleção própria. `children` = texto (pode conter ligações). Aceita name/required/checked/onChange.
export function Checkbox({ children, className, ...r }) {
  return (
    <label className={cx('k-chk', className)}>
      <input type="checkbox" {...r} />
      <span className="k-chk__t">{children}</span>
    </label>
  );
}

// Área de texto com rótulo, ajuda e erro.
export function Textarea({ label, hint, erro, className, id, ...r }) {
  const [fid, d] = useIds(id, hint || erro);
  return (
    <div className={cx('k-field', erro && 'has-erro', className)}>
      {label && <label htmlFor={fid} className="k-label">{label}</label>}
      <textarea id={fid} className="k-textarea" aria-invalid={!!erro || undefined} aria-describedby={d} {...r} />
      {(erro || hint) && <p id={d} className={erro ? 'k-erro' : 'k-hint'} role={erro ? 'alert' : undefined}>{erro || hint}</p>}
    </div>
  );
}

// Botão que abre o seletor de ficheiros. `onChange` recebe o evento do input.
export function FileButton({ children, accept = 'image/*', onChange, disabled, busy, variant = 'outline', size = 'md', icon = 'image', className }) {
  return (
    <label className={cx('k-btn', `k-btn--${variant}`, `k-btn--${size}`, (disabled || busy) && 'is-off', className)} aria-busy={busy || undefined}>
      {busy ? <span className="k-spin" aria-hidden="true" /> : icon && <Ico n={icon} s={size === 'sm' ? 16 : 18} />}
      <span className="k-btn__t">{children}</span>
      <input type="file" accept={accept} hidden disabled={disabled || busy} onChange={onChange} />
    </label>
  );
}

// Barra de pesquisa com botão de limpar. Controlada: `value` + `onChange(texto)`.
export function SearchBar({ value, onChange, placeholder = 'Pesquisar', label = 'Pesquisar', className, ...r }) {
  return (
    <div className={cx('k-input k-search', className)} role="search">
      <input type="search" inputMode="search" enterKeyHint="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={label} autoComplete="off" {...r} />
      {value && <button type="button" className="k-search__x" onClick={() => onChange('')} aria-label="Limpar pesquisa"><Ico n="x" s={16} /></button>}
      <button type="button" className="k-search__go" onClick={(ev) => { const i = ev.currentTarget.parentNode.querySelector('input'); if (value) i.blur(); else i.focus(); }} aria-label="Pesquisar"><Ico n="search" s={20} /></button>
    </div>
  );
}

// Selector próprio (sem o seletor do sistema). Mantém a API: value, onChange({ target: { value } }), name e <option> como filhos.
export function Selector({ label, hint, erro, options = [], className, id, children, value, defaultValue, onChange, name, disabled, ...r }) {
  const [fid, d] = useIds(id, hint || erro);
  const lista = children
    ? Children.toArray(children).map((o) => { const txt = Children.toArray(o.props.children).join(''); return { value: String(o.props.value ?? txt), label: txt }; })
    : options.map((o) => ({ value: String(o.value), label: o.label }));
  const [interno, setInterno] = useState(defaultValue);
  const [aberto, setAberto] = useState(false);
  const dlg = useRef(null);
  const atual = String(value ?? interno ?? lista[0]?.value ?? '');
  const titulo = label || r['aria-label'] || 'Escolher';
  useEffect(() => { const el = dlg.current; if (aberto && el && !el.open) { el.showModal(); el.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'center' }); } }, [aberto]);
  const escolher = (v) => { setInterno(v); setAberto(false); onChange?.({ target: { value: v, name } }); };
  return (
    <div className={cx('k-field', erro && 'has-erro', className)}>
      {label && <label htmlFor={fid} className="k-label">{label}</label>}
      <button type="button" id={fid} className="sel" disabled={disabled} aria-haspopup="listbox" aria-describedby={d} aria-label={label ? undefined : titulo} onClick={() => setAberto(true)}>
        <span>{lista.find((o) => o.value === atual)?.label}</span><Ico n="down" s={16} />
      </button>
      {name && <input type="hidden" name={name} value={atual} />}
      {aberto && <dialog ref={dlg} className="sel-dlg" aria-label={titulo} onClose={(e) => { e.stopPropagation(); setAberto(false); }} onClick={(e) => { if (e.target === e.currentTarget) setAberto(false); }}>
        <h3>{titulo}</h3>
        <div role="listbox">{lista.map((o) => <button type="button" role="option" aria-selected={o.value === atual} key={o.value} onClick={() => escolher(o.value)}>{o.label}{o.value === atual && <Ico n="check" s={18} />}</button>)}</div>
      </dialog>}
      {(erro || hint) && <p id={d} className={erro ? 'k-erro' : 'k-hint'} role={erro ? 'alert' : undefined}>{erro || hint}</p>}
    </div>
  );
}

// Interruptor. `children` = texto visível (opcional); sem texto, passar `label`.
export function Toggle({ checked, onChange, label, children, disabled, className, ...r }) {
  const btn = (
    <button type="button" role="switch" aria-checked={!!checked} aria-label={children ? undefined : label} disabled={disabled} className={cx('k-toggle', checked && 'on', !children && className)} onClick={() => onChange?.(!checked)} {...r}>
      <span className="k-toggle__thumb" />
    </button>
  );
  if (!children) return btn;
  return <span className={cx('k-toggle-row', className)}><span className="k-toggle-row__t">{children}</span>{btn}</span>;
}

// Quantidade: − 2 +. `remover` troca o − por um caixote do lixo quando o valor chega a `min + 1`.
export function Stepper({ value, onChange, min = 0, max = 10, label = 'Quantidade', remover = false, size = 'md', disabled }) {
  const trash = remover && value === min + 1;
  return (
    <div className={cx('k-step', `k-step--${size}`)} role="group" aria-label={label}>
      <button type="button" className={cx(trash && 'is-trash')} onClick={() => onChange(Math.max(min, value - 1))} disabled={disabled || value <= min} aria-label={trash ? 'Remover' : 'Menos'}>
        <Ico n={trash ? 'trash' : 'minus'} s={size === 'sm' ? 14 : 16} />
      </button>
      <output key={value} className="k-step__n" aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={disabled || value >= max} aria-label="Mais"><Ico n="plus" s={size === 'sm' ? 14 : 16} /></button>
    </div>
  );
}

/* ---------- Navegação por separadores ---------- */
// Navegação por setas (←/→/Home/End) partilhada por Tabs e Segmented.
function useRoving(count, onPick) {
  return (e, i) => {
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    let n = null;
    if (k) n = (i + k + count) % count; else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = count - 1;
    if (n == null) return;
    e.preventDefault(); onPick(n);
    e.currentTarget.parentElement.querySelectorAll('button')[n]?.focus();
  };
}

// Separadores sublinhados. `items`: [{ id, label, icon?, badge? }].
export function Tabs({ items, value, onChange, label = 'Separadores', className }) {
  const key = useRoving(items.length, (n) => onChange(items[n].id));
  return (
    <div className={cx('k-tabs', className)} role="tablist" aria-label={label}>
      {items.map((t, i) => (
        <button key={t.id} type="button" role="tab" aria-selected={t.id === value} tabIndex={t.id === value ? 0 : -1} className={cx('k-tab', t.id === value && 'on')} onClick={() => onChange(t.id)} onKeyDown={(e) => key(e, i)}>
          {t.icon && <Ico n={t.icon} s={16} />}{t.label}{t.badge > 0 && <i className="k-tab__n">{t.badge}</i>}
        </button>
      ))}
    </div>
  );
}

// Controlo segmentado com indicador deslizante. `items`: [{ id, label }] (2–4 opções, larguras iguais).
export function Segmented({ items, value, onChange, label = 'Opções', className }) {
  const key = useRoving(items.length, (n) => onChange(items[n].id));
  const i = Math.max(0, items.findIndex((t) => t.id === value));
  return (
    <div className={cx('k-seg', className)} role="radiogroup" aria-label={label} style={{ '--n': items.length, '--i': i }}>
      <span className="k-seg__thumb" aria-hidden="true" />
      {items.map((t, k) => (
        <button key={t.id} type="button" role="radio" aria-checked={t.id === value} tabIndex={t.id === value ? 0 : -1} className={cx('k-seg__b', t.id === value && 'on')} onClick={() => onChange(t.id)} onKeyDown={(e) => key(e, k)}>{t.label}</button>
      ))}
    </div>
  );
}

// Barra de navegação. `variant`: bottom (telemóvel) | side (computador). `items`: [{ id, label, icon, badge? }].
export function NavBar({ items, value, onChange, variant = 'bottom', label = 'Navegação', className }) {
  return (
    <nav className={cx('k-nav', `k-nav--${variant}`, className)} aria-label={label}>
      {items.map((t) => (
        <button key={t.id} type="button" className={cx('k-nav__b', t.id === value && 'on', t.cls)} aria-current={t.id === value ? 'page' : undefined} onClick={() => onChange(t.id)}>
          <span className="k-nav__ico"><Ico n={t.icon} s={22} />{t.badge > 0 && <i className="k-nav__n" aria-label={`${t.badge} pendentes`}>{t.badge}</i>}</span>
          <span className="k-nav__t">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

/* ---------- Menu suspenso ---------- */
// `trigger`: conteúdo do botão que abre; `items`: [{ label, icon?, onSelect, perigo?, disabled? }].
export function Dropdown({ trigger, items, label = 'Menu', align = 'end', className }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef(null);
  const fechar = useCallback(() => setAberto(false), []);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e) => { if (!raiz.current?.contains(e.target)) fechar(); };
    document.addEventListener('pointerdown', fora);
    raiz.current?.querySelector('[role=menuitem]:not(:disabled)')?.focus();
    return () => document.removeEventListener('pointerdown', fora);
  }, [aberto, fechar]);
  const tecla = (e) => {
    if (e.key === 'Escape') { fechar(); raiz.current?.querySelector('.k-dd__t')?.focus(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const b = [...raiz.current.querySelectorAll('[role=menuitem]:not(:disabled)')];
    const i = b.indexOf(document.activeElement);
    b[(i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length]?.focus();
  };
  return (
    <div className={cx('k-dd', className)} ref={raiz} onKeyDown={tecla}>
      <button type="button" className="k-dd__t k-btn k-btn--outline k-btn--md" aria-haspopup="menu" aria-expanded={aberto} aria-label={typeof trigger === 'string' ? undefined : label} onClick={() => setAberto((a) => !a)}>
        {trigger}<Ico n="down" s={16} />
      </button>
      {aberto && (
        <div className={cx('k-dd__m', `k-dd__m--${align}`)} role="menu" aria-label={label}>
          {items.map((it) => (
            <button key={it.label} type="button" role="menuitem" disabled={it.disabled} className={cx('k-dd__i', it.perigo && 'perigo')} onClick={() => { fechar(); it.onSelect?.(); }}>
              {it.icon && <Ico n={it.icon} s={18} />}{it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Distintivos e progresso ---------- */
// tone: neutral | brand | ok | warn | dark
export function Badge({ tone = 'neutral', dot = false, className, children }) {
  return <span className={cx('k-badge', `k-badge--${tone}`, className)}>{dot && <i aria-hidden="true" />}{children}</span>;
}

// Barra de progresso. `tone`: brand | ok | warn.
export function Progress({ value, max = 100, label, tone = 'brand', className }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cx('k-prog', `k-prog--${tone}`, className)} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round(value)}>
      <i style={{ width: `${pct}%` }} />
    </div>
  );
}

// Progresso por etapas (ex.: Recebido → A preparar → Pronto). `atual` = índice da etapa em curso.
export function ProgressSteps({ etapas, atual, label = 'Progresso', className }) {
  return (
    <ol className={cx('k-pst', className)} aria-label={label}>
      {etapas.map((e, i) => <li key={e} className={cx(i < atual && 'feito', i === atual && 'atual')} aria-current={i === atual ? 'step' : undefined}><i>{i < atual ? <Ico n="check" s={12} /> : i + 1}</i><span>{e}</span></li>)}
    </ol>
  );
}

/* ---------- Janelas ---------- */
// Diálogo centrado (usa <dialog> real: foco preso, Esc fecha).
export function Dialog({ aberto, onClose, titulo, descricao, children, footer, bloquear = false, largo = false }) {
  return (
    <Modal aberto={aberto} onClose={onClose} bloquear={bloquear} label={titulo} className={cx('k-dlg', largo && 'k-dlg--l')}>
      <div className="k-dlg__c">
        {titulo && <h3 className="k-dlg__h">{titulo}</h3>}
        {descricao && <p className="k-dlg__p">{descricao}</p>}
        {children}
        {footer && <div className="k-dlg__f">{footer}</div>}
      </div>
    </Modal>
  );
}

// Folha inferior. Arrastar a pega para baixo (> 90 px) fecha.
export function BottomSheet({ aberto, onClose, titulo, children, footer, bloquear = false }) {
  const ref = useRef(null);
  const y0 = useRef(null);
  const mover = (e) => { if (y0.current == null) return; const dy = Math.max(0, e.clientY - y0.current); ref.current.style.transform = `translateY(${dy}px)`; ref.current.style.transition = 'none'; };
  const soltar = (e) => {
    if (y0.current == null) return;
    const dy = e.clientY - y0.current; y0.current = null;
    ref.current.style.transition = ''; ref.current.style.transform = '';
    if (dy > 90) onClose?.();
  };
  return (
    <Modal aberto={aberto} onClose={onClose} bloquear={bloquear} label={titulo} className="k-sheet">
      <div className="k-sheet__c" ref={ref}>
        <div className="k-sheet__grab" onPointerDown={(e) => { y0.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}><i /></div>
        {titulo && <div className="k-sheet__h"><h3 className="k-dlg__h">{titulo}</h3>
          {!bloquear && <button type="button" className="k-x" aria-label="Fechar" onClick={onClose}><svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>}</div>}
        <div className="k-sheet__b">{children}</div>
        {footer && <div className="k-dlg__f">{footer}</div>}
      </div>
    </Modal>
  );
}

// Avisos: `const [avisar, el] = useToasts()`; `avisar('texto', 'ok' | 'erro' | 'info')`. Renderizar `{el}` uma vez.
export function useToasts(duracao = 6000) {
  const [t, setT] = useState(null);
  useEffect(() => { if (!t) return; const id = setTimeout(() => setT(null), duracao); return () => clearTimeout(id); }, [t, duracao]);
  const avisar = useCallback((texto, tone = 'info') => setT({ texto, tone, k: Date.now() }), []);
  const el = t ? <div className="k-toasts"><Toast key={t.k} texto={t.texto} tone={t.tone} duracao={duracao} onClose={() => setT(null)} /></div> : null;
  return [avisar, el];
}
