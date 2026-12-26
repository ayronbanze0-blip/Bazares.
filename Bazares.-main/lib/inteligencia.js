// doI Intelligence: conclusões tiradas só das vendas reais devolvidas por /painel/estatisticas.
const soma = (l, k) => l.reduce((s, x) => s + x[k], 0);
const semana = (iso) => new Date(iso.slice(0, 10) + 'T12:00:00Z').getUTCDay();
const desloca = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);

export function analisar(d, hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Maputo' }).format(new Date())) {
  const dias = d.porDia.filter((x) => x.dia.slice(0, 10) < hoje); // o dia de hoje ainda está incompleto
  const ontem = dias.find((x) => x.dia.slice(0, 10) === desloca(hoje, -1)) || null;
  let variacao = null;
  if (dias.length >= 14) {
    const antes = soma(dias.slice(-14, -7), 'receita');
    if (antes > 0) variacao = Math.round((soma(dias.slice(-7), 'receita') / antes - 1) * 100);
  }
  // Previsão para amanhã: média dos últimos (até 4) dias iguais da semana.
  const alvo = semana(desloca(hoje, 1));
  const iguais = dias.filter((x) => semana(x.dia) === alvo).slice(-4);
  const previsao = iguais.length >= 2 && soma(iguais, 'pedidos') > 0 ? Math.round(soma(iguais, 'pedidos') / iguais.length) : null;
  const pico = (d.porHora || []).reduce((a, b) => (b.pedidos > (a?.pedidos || 0) ? b : a), null);
  const conselhos = [];
  if (variacao !== null && variacao <= -20) conselhos.push(`As vendas caíram ${-variacao}% nos últimos 7 dias. Vê se houve produtos esgotados ou horas fechadas.`);
  if (pico) conselhos.push(`Prepara ingredientes e equipa antes das ${pico.hora}h, a hora com mais pedidos.`);
  if (d.topProdutos?.length > 1) conselhos.push(`Experimenta um combo com “${d.topProdutos[0].nome}” e um produto que saia menos.`);
  return { ontem, variacao, previsao, pico, conselhos };
}
