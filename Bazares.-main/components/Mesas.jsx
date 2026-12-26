import { ativo, numPedido, fmt } from '@/lib/format';

// Mapa de mesas tirado dos pedidos em curso. Prioridade: pronto > em preparação > recebido.
const ESTADOS = [['pronto', 'Pronto'], ['preparacao', 'A preparar'], ['recebido', 'Novo'], ['novo', 'Novo']];

export default function Mesas({ max, pedidos }) {
  const curso = pedidos.filter(ativo);
  const ocupadas = new Set(curso.map((p) => Number(p.mesa))).size;
  return <details className="fx-sum"><summary>Mesas <small>{ocupadas} de {max} ocupadas</small></summary>
    <div className="mesas">
      {Array.from({ length: max }, (_, i) => {
        const l = curso.filter((p) => Number(p.mesa) === i + 1);
        const e = ESTADOS.find(([k]) => l.some((p) => p.estado === k));
        return <div key={i} className={`mesa${e ? ` ${e[0] === 'novo' ? 'recebido' : e[0]}` : ''}`} title={l.map((p) => `#${numPedido(p)}`).join(', ')}>
          <b>{i + 1}</b><small>{e ? e[1] : 'Livre'}</small>{l.length > 0 && <small>{fmt(l.reduce((s, p) => s + p.total, 0))}</small>}
        </div>;
      })}
    </div></details>;
}
