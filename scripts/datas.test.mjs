// Roda com: npm test (node --test). O Node 24 lê o .ts direto.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { datasVisiveis, hojeEmFortaleza, datasDaSaude } from '../lib/datas.ts';

const base = { quando: '', nome: '', titulo: '', texto: '', imagem: '', mensagem: '' };
const a = { ...base, data: '2026-12-11', aprovado: true };
const b = { ...base, data: '2026-12-12', aprovado: true };
const mes = { ...base, data: '2027-01-01', ate: '2027-01-31', aprovado: true };
const naoAprovada = { ...base, data: '2026-12-11', aprovado: false };

/** O que a página mostra num instante, do jeito que o componente calcula. */
const noAr = (lista, instante) => datasVisiveis(lista, hojeEmFortaleza(new Date(instante)));

test('card futuro fica escondido até a meia-noite de Fortaleza', () => {
  assert.deepEqual(noAr([a], '2026-12-10T23:59:59-03:00'), []);
  assert.deepEqual(noAr([a], '2026-12-11T00:00:00-03:00'), [a]);
});

test('fica até o fim do segundo dia depois da data e some', () => {
  assert.deepEqual(noAr([a], '2026-12-13T23:59:59-03:00'), [a]);
  assert.deepEqual(noAr([a], '2026-12-14T00:00:00-03:00'), []);
});

test('a janela atravessa a virada de mês e de ano', () => {
  const vespera = { ...base, data: '2026-12-31', aprovado: true };
  assert.deepEqual(noAr([vespera], '2027-01-02T23:59:59-03:00'), [vespera]);
  assert.deepEqual(noAr([vespera], '2027-01-03T00:00:00-03:00'), []);
});

test('o dia vira à meia-noite de Fortaleza, não de Londres', () => {
  assert.equal(hojeEmFortaleza(new Date('2026-12-11T02:59:59Z')), '2026-12-10');
  assert.equal(hojeEmFortaleza(new Date('2026-12-11T03:00:00Z')), '2026-12-11');
});

test('campanha com data final própria fica até o fim dela', () => {
  assert.deepEqual(noAr([mes], '2026-12-31T23:59:59-03:00'), []);
  assert.deepEqual(noAr([mes], '2027-01-01T00:00:00-03:00'), [mes]);
  assert.deepEqual(noAr([mes], '2027-01-31T23:59:59-03:00'), [mes]);
  assert.deepEqual(noAr([mes], '2027-02-01T00:00:00-03:00'), []);
});

test('sem aprovação, nunca aparece', () => {
  assert.deepEqual(datasVisiveis([naoAprovada], '2026-12-11'), []);
});

test('a mais recente vem primeiro', () => {
  assert.deepEqual(datasVisiveis([a, b], '2026-12-13'), [b, a]);
});

test('o calendário real do site: Engenheiro e Janeiro Branco', () => {
  const nomes = (instante) => noAr(datasDaSaude, instante).map((d) => d.nome);
  assert.deepEqual(nomes('2026-12-13T23:59:59-03:00'), ['Dia do Engenheiro']);
  assert.deepEqual(nomes('2026-12-14T00:00:00-03:00'), []);
  assert.deepEqual(nomes('2026-12-31T23:59:59-03:00'), []);
  assert.deepEqual(nomes('2027-01-01T00:00:00-03:00'), ['Janeiro Branco']);
  assert.deepEqual(nomes('2027-01-31T23:59:59-03:00'), ['Janeiro Branco']);
  assert.deepEqual(nomes('2027-02-01T00:00:00-03:00'), []);
});

test('toda data cadastrada tem os campos preenchidos e é uma data real', () => {
  for (const d of datasDaSaude) {
    for (const dia of [d.data, d.ate ?? d.data]) {
      assert.match(dia, /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(new Date(`${dia}T12:00:00Z`).toISOString().slice(0, 10), dia, `${dia} não existe`);
    }
    assert.ok((d.ate ?? d.data) >= d.data, `${d.data}: termina antes de começar`);
    for (const campo of ['quando', 'nome', 'titulo', 'texto', 'imagem', 'mensagem']) {
      assert.ok(d[campo].trim(), `${d.data}: ${campo} vazio`);
    }
    // A arte só sobe junto com a aprovação (ver lib/datas.ts).
    if (d.aprovado) {
      assert.ok(existsSync(new URL(`../public${d.imagem}`, import.meta.url)), `${d.data}: arte não está em public${d.imagem}`);
    }
  }
});
