import test from 'node:test';
import assert from 'node:assert';
import { analisar } from '../lib/inteligencia.js';

test('compara semanas e prevê amanhã sem contar o dia de hoje', () => {
  const porDia = Array.from({ length: 21 }, (_, i) => ({ dia: `2026-12-${String(i + 6).padStart(2, '0')}`, pedidos: 10, receita: 1000 }));
  const r = analisar({ porDia, porHora: [{ hora: 12, pedidos: 9 }], topProdutos: [] }, '2026-12-26');
  assert.equal(r.variacao, 0);
  assert.equal(r.previsao, 10);
  assert.equal(r.ontem.pedidos, 10);
  assert.equal(r.pico.hora, 12);
});
test('sem dados não inventa números', () => {
  const r = analisar({ porDia: [], porHora: [] }, '2026-12-26');
  assert.deepEqual([r.ontem, r.variacao, r.previsao, r.pico], [null, null, null, null]);
});
