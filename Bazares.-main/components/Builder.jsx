'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Ico from './Ico';
import Chef from './Chef';
import Preview from './preview/Preview';
import { comVisual, estiloDe, mudancas } from '@/lib/visual';
import { fmt } from '@/lib/format';
import { musica, tocar, vibrar } from '@/lib/som';
import { Button } from './kit';

// Construtor de pratos: o cliente mexe nos ingredientes e vê, ao vivo, a ilustração do que vai receber.
// Em ecrã cheio dentro de uma <dialog> (cardápio) ou embutido numa página (`inline`, na landing).
const PREF = 'doi.pref';
const lerPref = () => { try { return { som: true, musica: false, avatar: true, ...JSON.parse(localStorage.getItem(PREF) || '{}') }; } catch { return { som: true, musica: false, avatar: true }; } };
const gravarPref = (p) => { try { localStorage.setItem(PREF, JSON.stringify(p)); } catch {} };

const FALAS = {
  mais: {
    carne: ['Reforçado.', 'Mais carne, mais sabor.'], bacon: ['Bacon é sempre bem-vindo.'], queijo: ['Bem derretido.'], ovo: ['Com ovo fica um senhor prato.'],
    alface: ['Bem fresquinho.'], tomate: ['Fresco e suculento.'], molho: ['Molho à vontade.'], frango: ['Bem tostadinho.'], mozz: ['Fios de queijo!'], chant: ['Com chantilly sabe a festa.'],
    _: ['Boa escolha.', 'Fica ainda melhor.', 'Com gosto.'],
  },
  menos: { _: ['Sem problema.', 'Menos é mais.', 'Anotado.'] },
  max: ['Já não cabe mais nada.', 'Esse é o máximo.'],
  min: ['Esse faz falta no prato.'],
};
const sorteio = (l, ant) => { const o = l.filter((x) => x !== ant); return o[Math.floor(Math.random() * o.length)] || l[0]; };

export default function Builder({ produto, restaurante, onAdd, onClose, inline = false, labelOk = 'Concluir' }) {
  const ings = useMemo(() => comVisual(produto.ings), [produto]);
  const estilo = produto.estilo || estiloDe(ings);
  const [qtys, setQtys] = useState(() => Object.fromEntries(ings.map((g) => [g.id, g.qty])));
  const [pref, setPref] = useState({ som: true, musica: false, avatar: true });
  const [ultimo, setUltimo] = useState(null);
  const [fala, setFala] = useState(null);
  const ant = useRef('');
  const extras = useMemo(() => new Set(ings.filter((g) => g.min === 0 && g.qty === 0).map((g) => g.id)), [ings]);
  const lista = useMemo(() => [...ings.filter((g) => !extras.has(g.id)), ...ings.filter((g) => extras.has(g.id))], [ings, extras]);

  useEffect(() => { const p = lerPref(); setPref(p); setFala({ k: 0, t: inline ? 'Experimenta: toca no +.' : 'Monta ao teu gosto.' }); return () => musica(false); }, [inline]);
  useEffect(() => { if (!fala) return; const t = setTimeout(() => setFala((f) => (f && f.k === fala.k ? { ...f, fim: true } : f)), 3400); return () => clearTimeout(t); }, [fala]);

  const atuais = useMemo(() => ings.map((g) => ({ ...g, qty: qtys[g.id] })), [ings, qtys]);
  const total = atuais.reduce((s, g) => s + g.preco * g.qty, 0);
  const incluidos = atuais.filter((g) => g.qty > 0).length;

  const dizer = useCallback((t) => { ant.current = t; setFala((f) => ({ k: (f?.k || 0) + 1, t })); }, []);
  const mudar = (g, d) => {
    const q = qtys[g.id];
    if (d > 0 && q >= g.max) { if (pref.som) tocar('max'); vibrar(20); return dizer(sorteio(FALAS.max, ant.current)); }
    if (d < 0 && q <= g.min) { if (pref.som) tocar('max'); vibrar(20); return dizer(sorteio(FALAS.min, ant.current)); }
    setQtys((s) => ({ ...s, [g.id]: q + d })); setUltimo(g.id);
    if (pref.som) tocar(d > 0 ? 'add' : 'rem');
    vibrar(8);
    dizer(sorteio(d > 0 ? FALAS.mais[g.v] || FALAS.mais._ : FALAS.menos._, ant.current));
  };
  const trocar = (k) => { const p = { ...pref, [k]: !pref[k] }; setPref(p); gravarPref(p); if (k === 'musica') musica(p.musica); if (k === 'som' && p.som) tocar('add'); };
  const concluir = () => {
    if (pref.som) tocar('ok');
    const mods = mudancas(ings, qtys);
    onAdd?.({ produtoId: produto.id, nome: mods.length ? `${produto.nome} (personalizado)` : produto.nome, preco: total, qty: 1, ings: qtys, mods });
  };

  const cartao = (g) => {
    const q = qtys[g.id], noMax = q >= g.max, noMin = q <= g.min;
    return (
      <li key={g.id} className={`bd-ing${ultimo === g.id ? ' recente' : ''}`}>
        <div className="bd-n"><b>{g.nome}</b><small>{fmt(g.preco)}{g.max > 1 ? ` · até ${g.max}` : ''}{g.min > 0 ? ' · obrigatório' : ''}</small></div>
        <div className="bd-step">
          <button type="button" className={noMin ? 'off' : ''} aria-disabled={noMin} onClick={() => mudar(g, -1)} aria-label={`Menos ${g.nome}`}><Ico n="minus" s={18} /></button>
          <output aria-live="polite" aria-label={`${g.nome}: ${q}`}>{q}</output>
          <button type="button" className={noMax ? 'off' : ''} aria-disabled={noMax} onClick={() => mudar(g, 1)} aria-label={`Mais ${g.nome}`}><Ico n="plus" s={18} /></button>
        </div>
      </li>
    );
  };
  const base = lista.filter((g) => !extras.has(g.id)), ex = lista.filter((g) => extras.has(g.id));

  return (
    <div className={`bd${inline ? ' inline' : ''}`}>
      {!inline && <header className="bd-head">
        <button type="button" className="bd-x" onClick={onClose} aria-label="Fechar"><Ico n="x" s={22} /></button>
        <div className="bd-tit"><h2>{produto.nome}</h2>{restaurante && <small>{restaurante}</small>}</div>
        <button type="button" className={`bd-ic${pref.musica ? ' on' : ''}`} aria-pressed={pref.musica} aria-label="Música de fundo" onClick={() => trocar('musica')}><Ico n="note" s={22} /></button>
        <button type="button" className={`bd-ic${pref.som ? ' on' : ''}`} aria-pressed={pref.som} aria-label="Sons" onClick={() => trocar('som')}><Ico n={pref.som ? 'volume' : 'mute'} s={22} /></button>
        <button type="button" className={`bd-av${pref.avatar ? ' on' : ''}`} aria-pressed={pref.avatar} onClick={() => trocar('avatar')}>Avatar</button>
      </header>}

      <div className="bd-stage">
        {pref.avatar && <div className="bd-chef"><Chef falando={!!fala && !fala.fim} />{fala && !fala.fim && <p className="bd-fala" key={fala.k} role="status">{fala.t}</p>}</div>}
        <div className="bd-arte"><Preview ings={atuais} estilo={estilo} /></div>
        <div className="bd-prog" aria-label={`${incluidos} de ${atuais.length} ingredientes`}>
          <div className="bd-seg">{atuais.map((g) => <i key={g.id} className={g.qty > 0 ? (ultimo === g.id ? 'hot' : 'on') : ''} />)}</div>
          <b>{incluidos}/{atuais.length}</b>
        </div>
      </div>

      <div className="bd-meio">
        <ul className="bd-lista">
          {base.map(cartao)}
          {ex.length > 0 && <li className="bd-grp" aria-hidden="true">Extras</li>}
          {ex.map(cartao)}
        </ul>
      </div>

      <footer className="bd-foot">
        <div className="bd-tot"><small>Total</small><b>{fmt(total)}</b></div>
        <Button className="bd-ok" type="button"  onClick={concluir}>{labelOk}</Button>
      </footer>
    </div>
  );
}
