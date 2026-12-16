import { simular } from "./nucleo.ts";
import type { Entrada, Resultado } from "./nucleo.ts";

// Demo determinística offline — freelancer × cliente, referência 2026-12-16.
export function entradaDemo(): Entrada {
  return {
    parte_a: "Lia (freelancer)",
    parte_b: "Cliente",
    interesses: [
      { nome: "preço justo", peso_a: 9, peso_b: 8 },
      { nome: "prazo folgado", peso_a: 8, peso_b: 3 },
      { nome: "entrega rápida", peso_a: 2, peso_b: 9 },
      { nome: "pagamento adiantado", peso_a: 7, peso_b: 2 },
      { nome: "suporte pós-entrega", peso_a: 3, peso_b: 7 },
    ],
    opcoes: [
      { nome: "preço cheio, prazo curto",
        atendimento: { "preço justo": 1, "prazo folgado": 0.2, "entrega rápida": 1, "pagamento adiantado": 0.5, "suporte pós-entrega": 0.4 } },
      { nome: "desconto com adiantamento e prazo folgado",
        atendimento: { "preço justo": 0.7, "prazo folgado": 1, "entrega rápida": 0.4, "pagamento adiantado": 1, "suporte pós-entrega": 0.8 } },
      { nome: "escopo enxuto, entrega em 2 fases",
        atendimento: { "preço justo": 0.8, "prazo folgado": 0.7, "entrega rápida": 0.7, "pagamento adiantado": 0.6, "suporte pós-entrega": 0.6 } },
    ],
    preco: { minimo_vendedor: 4000, maximo_comprador: 5500, proposta: 4800 },
    concessoes: { inicio_a: 6000, inicio_b: 3500, rodadas: 4, ritmo_a: 0.18, ritmo_b: 0.22 },
  };
}

export function executarDemo(): Resultado {
  return simular(entradaDemo());
}

export function relatorioDemo(): string {
  const r = executarDemo();
  let s = "ARA 171 — Negociação Básica · demo offline (referência 2026-12-16, dados fictícios)\n";
  s += `${r.parte_a} × ${r.parte_b}\n`;
  for (const o of r.opcoes) {
    s += `Opção "${o.nome}": ganha-ganha ${o.indice_ganha_ganha}/100 (${r.parte_a} ${o.satisfacao_a}%, ${r.parte_b} ${o.satisfacao_b}%) — ${o.leitura}\n`;
  }
  for (const m of r.moedas_de_troca) s += `Moeda de troca: ${m}\n`;
  s += `Zona de acordo: ${r.zona_de_acordo.leitura}\n`;
  const ult = r.concessoes[r.concessoes.length - 1];
  s += `Concessões simuladas: após ${ult.rodada} rodadas, ${r.parte_a} em ${ult.a} e ${r.parte_b} em ${ult.b}\n`;
  s += `Resumo: ${r.resumo}\n`;
  return s;
}
