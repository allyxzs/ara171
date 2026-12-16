// Núcleo do ARA 171 — Negociação Básica.
// Interesses ponderados dos dois lados, opções pontuadas por satisfação
// de cada parte, índice ganha-ganha, zona de possível acordo (ZOPA) de
// preço e simulação de concessões. Só stdlib do Node, offline.

export interface Interesse {
  nome: string;
  peso_a: number; // 0..10, quanto importa para a parte A
  peso_b: number; // 0..10, quanto importa para a parte B
}

export interface Opcao {
  nome: string;
  atendimento: Record<string, number>; // interesse -> 0..1
}

export interface Preco {
  minimo_vendedor: number;
  maximo_comprador: number;
  proposta: number;
}

export interface Concessoes {
  inicio_a: number;
  inicio_b: number;
  rodadas: number;
  ritmo_a: number; // fração da distância cedida por rodada, 0..1
  ritmo_b: number;
}

export interface Entrada {
  parte_a: string;
  parte_b: string;
  interesses: Interesse[];
  opcoes: Opcao[];
  preco?: Preco;
  concessoes?: Concessoes;
}

export interface OpcaoAvaliada {
  nome: string;
  satisfacao_a: number;
  satisfacao_b: number;
  indice_ganha_ganha: number;
  leitura: string;
}

export interface Resultado {
  parte_a: string;
  parte_b: string;
  opcoes: OpcaoAvaliada[];
  melhor_opcao: string;
  moedas_de_troca: string[];
  zona_de_acordo: {
    existe: boolean;
    de: number | null;
    ate: number | null;
    proposta: number | null;
    proposta_na_zona: boolean;
    leitura: string;
  };
  concessoes: { rodada: number; a: number; b: number }[];
  resumo: string;
}

export class ErroNegociacao extends Error {}

function validar(e: Entrada): void {
  if (!e || typeof e !== "object") throw new ErroNegociacao("entrada deve ser um objeto JSON");
  if (!e.parte_a || !e.parte_b) throw new ErroNegociacao("informe parte_a e parte_b");
  if (!Array.isArray(e.interesses) || e.interesses.length === 0)
    throw new ErroNegociacao("informe ao menos um interesse");
  if (!Array.isArray(e.opcoes) || e.opcoes.length === 0)
    throw new ErroNegociacao("informe ao menos uma opção");
  for (const i of e.interesses) {
    if (!i.nome) throw new ErroNegociacao("interesse sem nome");
    for (const [campo, v] of [["peso_a", i.peso_a], ["peso_b", i.peso_b]] as const) {
      if (typeof v !== "number" || v < 0 || v > 10)
        throw new ErroNegociacao(`${campo} de "${i.nome}" deve ficar entre 0 e 10`);
    }
  }
  for (const o of e.opcoes) {
    if (!o.nome || !o.atendimento) throw new ErroNegociacao("opção precisa de nome e atendimento");
    for (const [k, v] of Object.entries(o.atendimento)) {
      if (typeof v !== "number" || v < 0 || v > 1)
        throw new ErroNegociacao(`atendimento de "${k}" na opção "${o.nome}" deve ficar entre 0 e 1`);
    }
  }
  if (e.preco) {
    for (const v of [e.preco.minimo_vendedor, e.preco.maximo_comprador, e.preco.proposta]) {
      if (typeof v !== "number" || v < 0) throw new ErroNegociacao("preços devem ser números >= 0");
    }
  }
  if (e.concessoes) {
    const c = e.concessoes;
    if (!Number.isInteger(c.rodadas) || c.rodadas < 1 || c.rodadas > 50)
      throw new ErroNegociacao("rodadas deve ser inteiro entre 1 e 50");
    for (const r of [c.ritmo_a, c.ritmo_b]) {
      if (typeof r !== "number" || r < 0 || r > 1)
        throw new ErroNegociacao("ritmo de concessão deve ficar entre 0 e 1");
    }
  }
}

function satisfacao(e: Entrada, o: Opcao, lado: "peso_a" | "peso_b"): number {
  let somaPesos = 0;
  let soma = 0;
  for (const i of e.interesses) {
    somaPesos += i[lado];
    soma += i[lado] * (o.atendimento[i.nome] ?? 0);
  }
  if (somaPesos === 0) return 0;
  return Math.round((soma / somaPesos) * 100);
}

export function simular(e: Entrada): Resultado {
  validar(e);
  const opcoes: OpcaoAvaliada[] = e.opcoes.map((o) => {
    const a = satisfacao(e, o, "peso_a");
    const b = satisfacao(e, o, "peso_b");
    const indice = Math.round((Math.min(a, b) * 2 + (a + b) / 2) / 3);
    const leitura =
      indice >= 75
        ? "ganha-ganha forte: os dois lados saem bem atendidos"
        : indice >= 55
          ? "acordo viável, com um lado cedendo mais"
          : indice >= 35
            ? "frágil: alguém sai perdendo e pode travar depois"
            : "perde-perde: volte aos interesses e crie opções novas";
    return { nome: o.nome, satisfacao_a: a, satisfacao_b: b, indice_ganha_ganha: indice, leitura };
  });
  opcoes.sort((x, y) => y.indice_ganha_ganha - x.indice_ganha_ganha);

  // Moeda de troca: importa muito para um lado e pouco para o outro.
  const moedas: string[] = [];
  for (const i of e.interesses) {
    if (i.peso_a >= 7 && i.peso_b <= 3)
      moedas.push(`"${i.nome}" importa muito para ${e.parte_a} e pouco para ${e.parte_b}: peça isso em troca de algo barato para você`);
    if (i.peso_b >= 7 && i.peso_a <= 3)
      moedas.push(`"${i.nome}" importa muito para ${e.parte_b} e pouco para ${e.parte_a}: ofereça isso e peça algo que você valoriza`);
  }
  if (moedas.length === 0)
    moedas.push("nenhuma moeda de troca óbvia: os interesses pesam parecido dos dois lados");

  let zona: Resultado["zona_de_acordo"];
  if (e.preco) {
    const { minimo_vendedor: min, maximo_comprador: max, proposta } = e.preco;
    const existe = min <= max;
    const naZona = existe && proposta >= min && proposta <= max;
    zona = {
      existe,
      de: existe ? min : null,
      ate: existe ? max : null,
      proposta,
      proposta_na_zona: naZona,
      leitura: !existe
        ? `sem zona de acordo: o mínimo do vendedor (${min}) passa do máximo do comprador (${max}) — negocie escopo, prazo ou condições, não só preço`
        : naZona
          ? `proposta ${proposta} dentro da zona ${min}–${max}: há acordo possível sem ninguém cruzar o próprio limite`
          : `proposta ${proposta} fora da zona ${min}–${max}: ajuste para dentro dela ou mude as condições`,
    };
  } else {
    zona = { existe: false, de: null, ate: null, proposta: null, proposta_na_zona: false,
      leitura: "sem preços informados: a zona de acordo aqui é a das opções acima" };
  }

  const concessoes: Resultado["concessoes"] = [];
  if (e.concessoes) {
    let { inicio_a: a, inicio_b: b } = e.concessoes;
    concessoes.push({ rodada: 0, a: arred(a), b: arred(b) });
    for (let r = 1; r <= e.concessoes.rodadas; r++) {
      const distancia = b - a;
      a += distancia * e.concessoes.ritmo_a;
      b -= distancia * e.concessoes.ritmo_b;
      concessoes.push({ rodada: r, a: arred(a), b: arred(b) });
    }
  }

  const melhor = opcoes[0];
  return {
    parte_a: e.parte_a,
    parte_b: e.parte_b,
    opcoes,
    melhor_opcao: melhor.nome,
    moedas_de_troca: moedas,
    zona_de_acordo: zona,
    concessoes,
    resumo: `melhor opção "${melhor.nome}" (ganha-ganha ${melhor.indice_ganha_ganha}/100; ${e.parte_a} ${melhor.satisfacao_a}%, ${e.parte_b} ${melhor.satisfacao_b}%) · ${zona.leitura}`,
  };
}

function arred(v: number): number {
  return Math.round(v * 100) / 100;
}
