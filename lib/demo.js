// Camada de dados de demonstração (localStorage). Trocar por API/Prisma quando houver backend.
const I = (a) => a.map(([id, nome, preco, qty, max, min]) => ({ id, nome, preco, qty, max, min: min || 0 }));
const P = (id, nome, cat, preco, desc, x) => ({ id, nome, cat, preco, desc, ativo: true, ...x });

export const TIPOS = { hamburgaria: 'Hamburgaria', pizzaria: 'Pizzaria', cafetaria: 'Cafetaria', restaurante: 'Restaurante' };
export const fmt = (n) => Number(n).toLocaleString('pt-PT') + ' MT';

export const MENUS = {
  hamburgaria: [
    P('p1', 'Hambúrguer completo', 'Hambúrgueres', 100, 'Pão, carne, queijo, alface, tomate e molho', { custom: true, ings: I([['pao', 'Pão', 15, 1, 1], ['carne', 'Carne', 45, 1, 3, 1], ['queijo', 'Queijo', 15, 1, 3], ['alface', 'Alface', 5, 1, 2], ['tomate', 'Tomate', 5, 1, 2], ['molho', 'Molho', 15, 1, 2], ['bacon', 'Bacon', 25, 0, 2], ['ovo', 'Ovo', 15, 0, 1]]) }),
    P('p2', 'Hambúrguer duplo', 'Hambúrgueres', 145, 'Carne a dobrar, queijo e molho da casa'),
    P('p3', 'Frango crocante', 'Hambúrgueres', 110, 'Frango panado, alface e maionese'),
    P('p4', 'Batata frita', 'Acompanhamentos', 50, 'Porção média'),
    P('p5', 'Sumo natural', 'Bebidas', 50, '330 ml, fruta do dia'),
    P('p6', 'Coca-Cola 330 ml', 'Bebidas', 40, 'Lata'),
  ],
  pizzaria: [
    P('p1', 'Pizza à tua maneira', 'Pizzas', 150, 'Massa, molho e mozzarella. Acrescenta o que quiseres', { custom: true, ings: I([['massa', 'Massa', 80, 1, 1, 1], ['molho', 'Molho de tomate', 20, 1, 1, 1], ['mozz', 'Mozzarella', 50, 1, 2], ['frango', 'Frango', 45, 0, 2], ['fiambre', 'Fiambre', 35, 0, 2], ['cogu', 'Cogumelos', 30, 0, 2]]) }),
    P('p2', 'Pizza Margherita', 'Pizzas', 180, 'Tomate, mozzarella e manjericão'),
    P('p3', 'Lasanha de carne', 'Massas', 230, 'Porção individual'),
    P('p4', 'Pão de alho', 'Entradas', 70, 'Quatro fatias'),
    P('p5', 'Sumo natural', 'Bebidas', 50, '330 ml, fruta do dia'),
    P('p6', 'Tiramisu', 'Sobremesas', 95, 'Porção individual'),
  ],
  cafetaria: [
    P('p1', 'Café à tua maneira', 'Cafés', 50, 'Espresso e leite vaporizado. Acrescenta extras', { custom: true, ings: I([['esp', 'Espresso', 35, 1, 3, 1], ['leite', 'Leite vaporizado', 15, 1, 1], ['chant', 'Chantilly', 15, 0, 1], ['cara', 'Caramelo', 10, 0, 2]]) }),
    P('p2', 'Cappuccino', 'Cafés', 65, 'Espresso, leite e espuma'),
    P('p3', 'Chá de limão', 'Chás', 40, 'Chá preto com limão'),
    P('p4', 'Croissant simples', 'Pastelaria', 45, 'Fresco do dia'),
    P('p5', 'Pastel de nata', 'Pastelaria', 35, 'Unidade'),
    P('p6', 'Tosta mista', 'Lanches', 85, 'Fiambre e queijo'),
  ],
  restaurante: [
    P('p1', 'Prato à tua maneira', 'Pratos do dia', 260, 'Frango grelhado, arroz e batata frita', { custom: true, ings: I([['fr', 'Frango grelhado', 180, 1, 1, 1], ['arroz', 'Arroz', 40, 1, 1], ['bat', 'Batata frita', 40, 1, 1], ['salada', 'Salada', 30, 0, 1], ['matapa', 'Matapa', 55, 0, 1]]) }),
    P('p2', 'Frango à zambeziana', 'Pratos do dia', 380, 'Frango em molho de coco'),
    P('p3', 'Camarão grelhado', 'Pratos do dia', 650, 'Seis camarões com arroz'),
    P('p4', 'Matapa com arroz', 'Tradicionais', 220, 'Folhas de mandioca e amendoim'),
    P('p5', 'Cerveja 2M', 'Bebidas', 65, 'Garrafa 340 ml'),
    P('p6', 'Pudim', 'Sobremesas', 80, 'Porção individual'),
  ],
};

function seed(tipo, nome) {
  let s = 42; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const produtos = JSON.parse(JSON.stringify(MENUS[tipo] || MENUS.restaurante));
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const pedidos = [];
  for (let k = 0; k < 24; k++) {
    const p = produtos[Math.floor(r() * produtos.length)];
    const qty = 1 + (r() < 0.3 ? 1 : 0);
    const ts = Math.min(Date.now() - 6e4, d0.getTime() + (10 + Math.floor(k / 2)) * 36e5);
    pedidos.push({ id: 1001 + k, mesa: r() < 0.2 ? 'Balcão' : String(1 + Math.floor(r() * 10)), itens: [{ nome: p.nome, preco: p.preco, qty }], total: p.preco * qty, estado: k < 18 ? 'entregue' : ['pronto', 'preparacao', 'preparacao', 'novo', 'novo', 'novo'][k - 18], ts });
  }
  const mesas = Array.from({ length: 10 }, (_, i) => ({ n: i + 1, estado: [4, 9].includes(i + 1) ? 'ocupada' : i === 1 ? 'conta' : 'livre' }));
  const clientes = ['Anabela Matsinhe', 'Carlos Mondlane', 'Fátima Cossa', 'Joaquim Tembe', 'Ivone Macamo'].map((n, i) => ({ nome: n, tel: '+258 84 000 ' + (1001 + i), visitas: 2 + Math.floor(r() * 12), pontos: Math.floor(r() * 700) }));
  return { restaurante: nome, tipo, produtos, pedidos, mesas, clientes };
}

export const DEMOS = [['burger-casa', 'Burger Casa', 'hamburgaria'], ['forno-indico', 'Forno do Índico', 'pizzaria'], ['cafe-polana', 'Café Polana', 'cafetaria'], ['grelhados-baia', 'Grelhados da Baía', 'restaurante']];
export const MESA = { livre: 'Livre', ocupada: 'Ocupada', conta: 'A pagar' };
export const nivel = (p) => (p >= 500 ? 'Ouro' : p >= 200 ? 'Prata' : 'Bronze');
export function registarCliente(d, c, total) {
  if (!c.tel) return;
  d.clientes ||= [];
  let x = d.clientes.find((k) => k.tel === c.tel);
  if (!x) d.clientes.push((x = { nome: c.nome || 'Cliente', tel: c.tel, visitas: 0, pontos: 0 }));
  x.visitas++; x.pontos += Math.floor(total / 10);
}

const K = 'doi.v4.';
export const saveDb = (id, d) => { try { localStorage.setItem(K + id, JSON.stringify(d)); } catch {} };
export function loadDb(id, tipo, nome) {
  try { const r = localStorage.getItem(K + id); if (r) return JSON.parse(r); } catch {}
  const d = seed(tipo, nome); saveDb(id, d); return d;
}
