import { readFileSync, writeFileSync } from "node:fs";
import { relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { simular } from "./nucleo.ts";
import type { Entrada } from "./nucleo.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

const AJUDA = `ARA 171 — Negociação Básica
Interesses, propostas e acordos ganha-ganha, sem sair da sua máquina.

Uso:
  ara171 demo                     demonstração determinística offline
  ara171 simular <arquivo.json>   simula a negociação do arquivo (JSON)
  ara171 grafico [arquivo]        gráfico SVG da demo (stdout ou arquivo)
  ara171 serve [porta]            interface web em http://127.0.0.1:${PORTA_PADRAO}
  ara171 --version                mostra a versão
  ara171 --help                   esta ajuda
`;

const args = process.argv.slice(2);
const cmd = args[0] ?? "--help";
try {
  if (cmd === "demo") {
    process.stdout.write(relatorioDemo());
  } else if (cmd === "simular") {
    if (!args[1]) throw new Error("informe o arquivo JSON (ex.: exemplo/negociacao-exemplo.json)");
    const entrada = JSON.parse(readFileSync(args[1], "utf-8")) as Entrada;
    console.log(JSON.stringify(simular(entrada), null, 2));
  } else if (cmd === "grafico") {
    if (args[1]) {
      writeFileSync(args[1], gerarGrafico());
      console.log(`gráfico gravado em ${args[1]}`);
    } else {
      process.stdout.write(gerarGrafico());
    }
  } else if (cmd === "serve" || cmd === "servir") {
    const porta = args[1] ? Number(args[1]) : PORTA_PADRAO;
    if (!Number.isInteger(porta) || porta < 1 || porta > 65535)
      throw new Error(`porta inválida: ${args[1]}`);
    servir(porta);
  } else if (cmd === "--version" || cmd === "-v" || cmd === "versao") {
    console.log(`ARA 171 Negociação Básica ${VERSAO}`);
  } else if (cmd === "--help" || cmd === "-h" || cmd === "ajuda") {
    process.stdout.write(AJUDA);
  } else {
    console.error(`comando desconhecido: ${cmd}\n\n${AJUDA}`);
    process.exit(2);
  }
} catch (e) {
  console.error(`erro: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}
