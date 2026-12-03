// Roda com: npm test (node --test). O Node 24 lê o .ts direto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { datasVisiveis, hojeEmBrasilia, datasDaSaude } from '../lib/datas.ts';

const base = { quando: '', nome: '', titulo: '', texto: '', imagem: '', mensagem: '' };
const a = { ...base, data: '2026-12-11', aprovado: true };
const b = { ...base, data: '2027-01-01', aprovado: true };
const naoAprovada = { ...base, data: '2026-12-01', aprovado: false };

test('antes do dia, a data não aparece', () => {
  assert.deepEqual(datasVisiveis([a], '2026-12-10'), []);
});

test('no próprio dia, aparece', () => {
  assert.deepEqual(datasVisiveis([a], '2026-12-11'), [a]);
});

test('sem aprovação, nunca aparece', () => {
  assert.deepEqual(datasVisiveis([naoAprovada], '2030-01-01'), []);
});

test('a mais recente vem primeiro', () => {
  assert.deepEqual(datasVisiveis([a, b], '2027-02-01'), [b, a]);
});

test('o dia vira à meia-noite de Brasília, não de Londres', () => {
  // 02:30 UTC do dia 11 ainda é 23:30 do dia 10 em Brasília (UTC-3).
  assert.equal(hojeEmBrasilia(new Date('2026-12-11T02:30:00Z')), '2026-12-10');
  assert.equal(hojeEmBrasilia(new Date('2026-12-11T03:00:00Z')), '2026-12-11');
});

test('toda data cadastrada tem os campos preenchidos e é uma data real', () => {
  for (const d of datasDaSaude) {
    assert.match(d.data, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(`${d.data}T12:00:00Z`).toISOString().slice(0, 10), d.data, `${d.data} não existe`);
    for (const campo of ['quando', 'nome', 'titulo', 'texto', 'imagem', 'mensagem']) {
      assert.ok(d[campo].trim(), `${d.data}: ${campo} vazio`);
    }
    // A arte só sobe junto com a aprovação (ver lib/datas.ts).
    if (d.aprovado) {
      assert.ok(existsSync(new URL(`../public${d.imagem}`, import.meta.url)), `${d.data}: arte não está em public${d.imagem}`);
    }
  }
});
