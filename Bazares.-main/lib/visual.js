// Desenho de cada ingrediente (v) e estilo da ilustração. O backend (src/visual.js) devolve ambos;
// isto serve de rede de segurança para dados de demonstração e para produtos que ainda não os tenham.

export const VISUAIS = [
  ['pao', 'Pão'], ['carne', 'Carne'], ['queijo', 'Queijo'], ['alface', 'Alface'], ['tomate', 'Tomate'], ['molho', 'Molho'], ['bacon', 'Bacon'], ['ovo', 'Ovo'], ['cebola', 'Cebola'], ['picles', 'Pepino / picles'],
  ['massa', 'Massa de pizza'], ['mozz', 'Mozzarella'], ['frango', 'Frango'], ['fiambre', 'Fiambre / pepperoni'], ['cogu', 'Cogumelos'], ['azeitona', 'Azeitonas'], ['pimento', 'Pimento'],
  ['esp', 'Café / espresso'], ['leite', 'Leite'], ['chant', 'Chantilly'], ['cara', 'Caramelo / calda'],
  ['arroz', 'Arroz'], ['bat', 'Batata frita'], ['salada', 'Salada'], ['matapa', 'Matapa / verdes'], ['peixe', 'Peixe'], ['camarao', 'Camarão'],
  ['outro', 'Outro'],
];
const IDS = VISUAIS.map(([id]) => id);

const REGRAS = [
  ['mozz', /mozz|mussarela|mozarela/], ['queijo', /queijo|cheddar|gouda|emmental|parmes/],
  ['molho', /\b(molho|maionese|ketchup|mostarda|barbecue|bbq|piri)/], ['pao', /\b(pao|bun|brioche)\b/],
  ['carne', /\b(carne|hamburguer|bife|patty|vaca|picanha)\b/], ['bacon', /bacon|toucinho/], ['ovo', /\bovos?\b/],
  ['alface', /alface|rucula|espinafre/], ['tomate', /tomate/], ['cebola', /cebola/], ['picles', /picles|pepino|pickle/],
  ['massa', /\bmassa\b/], ['frango', /frango|galinha/], ['fiambre', /fiambre|presunto|salame|chourico|pepperoni/],
  ['cogu', /cogumelo|champignon/], ['azeitona', /azeitona/], ['pimento', /pimento|pimentao/],
  ['esp', /espresso|\bcafe\b|\bbica\b/], ['leite', /\bleite\b/], ['chant', /chantilly|natas|\bcreme\b/], ['cara', /caramelo|calda|chocolate|\bmel\b/],
  ['arroz', /arroz/], ['bat', /batata/], ['salada', /salada|legumes/], ['matapa', /matapa|couve|mandioca|feijao/],
  ['camarao', /camarao|gamba|lagosta/], ['peixe', /peixe|tilapia|bacalhau|salmao/],
];
const limpo = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const inferirVisual = (nome) => REGRAS.find(([, re]) => re.test(limpo(nome)))?.[0] || 'outro';
export const comVisual = (ings) => (ings || []).map((g) => ({ ...g, v: IDS.includes(g.v) ? g.v : IDS.includes(g.id) ? g.id : inferirVisual(g.nome) }));

export function estiloDe(ings) {
  const vs = new Set(comVisual(ings).map((g) => g.v));
  const tem = (...l) => l.some((x) => vs.has(x));
  if (tem('pao')) return 'burger';
  if (tem('massa') && tem('mozz')) return 'pizza';
  if (tem('esp', 'leite', 'chant', 'cara') && !tem('arroz', 'bat', 'frango', 'peixe', 'camarao', 'salada', 'matapa', 'carne', 'massa')) return 'cafe';
  return 'prato';
}

// O que mudou face à receita: «+1 Carne», «sem Alface». Só para mostrar no carrinho (o servidor recalcula tudo).
export function mudancas(ings, qtys) {
  return ings.flatMap((g) => { const q = qtys[g.id] ?? g.qty, d = q - g.qty; return !d ? [] : q === 0 ? [`sem ${g.nome}`] : [`${d > 0 ? '+' : '−'}${Math.abs(d)} ${g.nome}`]; });
}

// Conjunto [desenho, quantidade] do que o cliente escolheu, na forma que o servidor guarda no pedido (viz).
export const vizDe = (ings, qtys) => comVisual(ings).filter((g) => (qtys[g.id] ?? g.qty) > 0).map((g) => [g.v, qtys[g.id] ?? g.qty]);
