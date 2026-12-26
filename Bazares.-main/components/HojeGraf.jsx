import { fmt } from '@/lib/format';
import { Card } from './kit';
import Grafico from './Grafico';

// O dia em números, calculado com os pedidos que o painel já recebe.
export default function HojeGraf({ pedidos }) {
  if (!pedidos.length) return null;
  const horas = {}, itens = {};
  for (const p of pedidos) {
    const h = new Date(p.createdAt).getHours();
    horas[h] = (horas[h] || 0) + p.total;
    for (const i of p.itens) itens[i.nome] = (itens[i.nome] || 0) + i.qty;
  }
  const hs = Object.keys(horas).map(Number), de = Math.min(...hs), ate = Math.max(...hs);
  const top = Object.entries(itens).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return <>
    <Card><h3>Vendas de hoje, por hora</h3>
      <Grafico titulo="Vendas de hoje por hora" vazio="Ainda sem vendas hoje." dados={Array.from({ length: ate - de + 1 }, (_, k) => de + k).map((h) => ({ v: horas[h] || 0, t: `${h}h · ${fmt(horas[h] || 0)}` }))} />
      <div className="gx"><small>{de}h</small><small>{ate}h</small></div></Card>
    <Card><h3>Mais pedidos hoje</h3>{top.map(([n, q]) => <div className="fila" key={n}><b>{n}</b><span>{q}×</span></div>)}</Card>
  </>;
}
