<p align="center"><img src="assets/demo.gif" alt="ARA 171 Negociação Básica em ação" width="820"></p>

<p align="center"><img src="assets/logo.svg" alt="Logo ARA 171" width="96"></p>

# ARA 171 — Negociação Básica

> Negociar não é vencer o outro: é descobrir o que cada lado valoriza e trocar o que custa pouco.

Ferramenta de prática para iniciantes em negociação: liste os **interesses** de cada parte com pesos, monte **opções** e veja a satisfação de cada lado e o **índice ganha-ganha**; descubra as **moedas de troca** (o que importa muito para um e pouco para o outro), confira se a proposta de preço cai na **zona de possível acordo** e simule **rodadas de concessão**.

Faz parte da família **1xx Fundamentos & Aprendizado** dos agentes ARA.
Roda **100% local e privado**: servidor só em `127.0.0.1:1710`, sem rede
externa, sem CDN, sem telemetria, só biblioteca padrão de TypeScript e zero
dependências. Nenhum dado sai da sua máquina.

## O que ele faz

- **Opções pontuadas dos dois lados** — satisfação ponderada por interesse e índice ganha-ganha que premia equilíbrio, não só média alta.
- **Moedas de troca automáticas** — interesses assimétricos viram sugestões concretas de troca.
- **Zona de acordo (ZOPA)** — mínimo do vendedor × máximo do comprador, com leitura honesta quando não há zona.
- **Simulação de concessões** — rodadas com ritmo de cada lado até convergir (ou não).
- **CLI + API JSON + interface web** — mesmo núcleo nos três, tudo offline.

## Demo (saída real, determinística e offline)

```console
$ ./bin/ara171 demo
ARA 171 — Negociação Básica · demo offline (referência 2026-12-16, dados fictícios)
Lia (freelancer) × Cliente
Opção "desconto com adiantamento e prazo folgado": ganha-ganha 71/100 (Lia (freelancer) 84%, Cliente 68%) — acordo viável, com um lado cedendo mais
Opção "escopo enxuto, entrega em 2 fases": ganha-ganha 70/100 (Lia (freelancer) 70%, Cliente 70%) — acordo viável, com um lado cedendo mais
Opção "preço cheio, prazo curto": ganha-ganha 62/100 (Lia (freelancer) 60%, Cliente 74%) — acordo viável, com um lado cedendo mais
Moeda de troca: "prazo folgado" importa muito para Lia (freelancer) e pouco para Cliente: peça isso em troca de algo barato para você
Moeda de troca: "entrega rápida" importa muito para Cliente e pouco para Lia (freelancer): ofereça isso e peça algo que você valoriza
Moeda de troca: "pagamento adiantado" importa muito para Lia (freelancer) e pouco para Cliente: peça isso em troca de algo barato para você
Moeda de troca: "suporte pós-entrega" importa muito para Cliente e pouco para Lia (freelancer): ofereça isso e peça algo que você valoriza
Zona de acordo: proposta 4800 dentro da zona 4000–5500: há acordo possível sem ninguém cruzar o próprio limite
Concessões simuladas: após 4 rodadas, Lia (freelancer) em 5020.8 e Cliente em 4696.8
Resumo: melhor opção "desconto com adiantamento e prazo folgado" (ganha-ganha 71/100; Lia (freelancer) 84%, Cliente 68%) · proposta 4800 dentro da zona 4000–5500: há acordo possível sem ninguém cruzar o próprio limite
```

## Interface

![Print da interface](assets/print.png)

Dashboard escuro verde com cartões de vidro e neon lima: o herói é a **mesa de negociação oval**, com os cartões de interesse de cada parte nas laterais e a zona de acordo no centro; abaixo, slider de proposta de preço e o ranking de opções. Arrastar o slider recalcula via API local.

## Gráfico gerado pelo próprio código

![Gráfico da demo](assets/grafico.svg)

O comando `grafico` regenera `assets/grafico.svg` byte a byte a partir dos
dados fixos da demo; o `make check` confere com `diff`.

## Como rodar

Pré-requisito: Node 22.18+ (TypeScript com type stripping nativo, zero dependências).

```console
./bin/ara171 demo                                  # demonstração offline
./bin/ara171 simular exemplo/negociacao-exemplo.json   # comando principal no exemplo
./bin/ara171 grafico assets/grafico.svg            # regenera o gráfico
./bin/ara171 serve                                 # http://127.0.0.1:1710
./bin/ara171 --version
```

Ou pelos atalhos: `make demo`, `make serve`, `make test`, `make check`.

## API JSON (só localhost)

| Rota | Método | O que devolve |
|---|---|---|
| `/api/health` | GET | `{"ok":true,"agente":"ara171","porta":1710}` |
| `/api/demo` | GET | resultado completo da demo determinística |
| `/api/simular` | POST | simula a negociação enviada em JSON |

Formato de entrada: veja `exemplo/negociacao-exemplo.json` (`parte_a`/`parte_b`, `interesses` com `peso_a`/`peso_b` de 0 a 10, `opcoes` com `atendimento` de 0 a 1 por interesse, `preco` e `concessoes` opcionais).

## Testes

```console
make check   # testes + gráfico byte a byte + demo + exemplo
```

11 testes (`node --test`) cobrindo núcleo (melhor opção, moedas de troca, ausência de zona, opção perfeita, convergência de concessões, entradas inválidas), demo/gráfico determinísticos e servidor (health, página, demo, POST e erros).

## Privacidade e limites honestos

- Nada é enviado para fora: sem contas, sem nuvem, sem analytics. Os textos
  que você digita ficam na memória do processo local.
- Os pesos são estimativas suas: a ferramenta organiza o raciocínio, mas quem valida o que o outro lado valoriza é a conversa real.
- É uma ferramenta de prática e reflexão para iniciantes, não substitui
  mentoria, terapia, aconselhamento jurídico ou experiência real.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
