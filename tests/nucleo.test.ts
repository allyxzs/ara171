import { test } from "node:test";
import assert from "node:assert/strict";
import { simular, ErroNegociacao } from "../src/nucleo.ts";
import { entradaDemo, executarDemo, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo: melhor opção é ganha-ganha e proposta está na zona", () => {
  const r = executarDemo();
  assert.ok(r.opcoes[0].indice_ganha_ganha >= 55);
  assert.equal(r.melhor_opcao, r.opcoes[0].nome);
  assert.equal(r.zona_de_acordo.existe, true);
  assert.equal(r.zona_de_acordo.proposta_na_zona, true);
  assert.equal(r.zona_de_acordo.de, 4000);
  assert.equal(r.zona_de_acordo.ate, 5500);
});

test("moedas de troca detectam assimetria de interesses", () => {
  const r = executarDemo();
  assert.ok(r.moedas_de_troca.some((m) => m.includes("prazo folgado")));
  assert.ok(r.moedas_de_troca.some((m) => m.includes("entrega rápida")));
});

test("sem zona de acordo quando mínimo passa do máximo", () => {
  const e = entradaDemo();
  e.preco = { minimo_vendedor: 6000, maximo_comprador: 5000, proposta: 5500 };
  const r = simular(e);
  assert.equal(r.zona_de_acordo.existe, false);
  assert.match(r.zona_de_acordo.leitura, /sem zona de acordo/);
});

test("opção que atende tudo pontua 100 dos dois lados", () => {
  const e = entradaDemo();
  e.opcoes = [{ nome: "perfeita", atendimento: Object.fromEntries(e.interesses.map((i) => [i.nome, 1])) }];
  const r = simular(e);
  assert.equal(r.opcoes[0].satisfacao_a, 100);
  assert.equal(r.opcoes[0].indice_ganha_ganha, 100);
});

test("concessões convergem rodada a rodada", () => {
  const r = executarDemo();
  assert.equal(r.concessoes.length, 5);
  const ult = r.concessoes[4];
  assert.ok(ult.b - ult.a < 2500);
  assert.ok(ult.a > 6000 - 2500 && ult.b < 3500 + 2500);
});

test("entradas inválidas falham com erro claro", () => {
  const e = entradaDemo();
  e.interesses[0].peso_a = 99;
  assert.throws(() => simular(e), ErroNegociacao);
  const e2 = entradaDemo();
  e2.opcoes[0].atendimento["preço justo"] = 2;
  assert.throws(() => simular(e2), ErroNegociacao);
  const e3 = entradaDemo();
  e3.opcoes = [];
  assert.throws(() => simular(e3), ErroNegociacao);
});

test("demo e gráfico determinísticos", () => {
  assert.equal(relatorioDemo(), relatorioDemo());
  assert.equal(gerarGrafico(), gerarGrafico());
  assert.match(gerarGrafico(), /Negociação Básica/);
  assert.match(relatorioDemo(), /Zona de acordo/);
});
