import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";
import { simular, ErroNegociacao } from "./nucleo.ts";
import type { Entrada } from "./nucleo.ts";

export const PORTA_PADRAO = 1710;
export const VERSAO = "1.0.0";
const LIMITE = 1024 * 1024;

function json(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "no-referrer",
  });
  res.end(corpo);
}

async function lerCorpo(req: IncomingMessage): Promise<string> {
  const partes: Buffer[] = [];
  let total = 0;
  for await (const p of req) {
    total += (p as Buffer).length;
    if (total > LIMITE) throw new ErroNegociacao("corpo maior que 1 MiB");
    partes.push(p as Buffer);
  }
  return Buffer.concat(partes).toString("utf-8");
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const rota = (req.url ?? "/").split("?")[0];
    try {
      if (rota === "/" && req.method === "GET") {
        const corpo = paginaHtml();
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
          "content-security-policy":
            "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'",
        });
        res.end(corpo);
      } else if (rota === "/api/health" && req.method === "GET") {
        json(res, 200, { ok: true, agente: "ara171", porta: PORTA_PADRAO });
      } else if (rota === "/api/demo" && req.method === "GET") {
        json(res, 200, executarDemo());
      } else if (rota === "/api/simular") {
        if (req.method !== "POST") return json(res, 405, { erro: "use POST nesta rota" });
        const entrada = JSON.parse(await lerCorpo(req)) as Entrada;
        json(res, 200, simular(entrada));
      } else {
        json(res, 404, { erro: "rota não encontrada" });
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      json(res, 400, { erro: msg });
    }
  });
}

export function servir(porta = PORTA_PADRAO): Server {
  const s = criarServidor();
  s.listen(porta, "127.0.0.1", () =>
    console.log(`ARA 171 — Negociação Básica em http://127.0.0.1:${porta} (só nesta máquina)`));
  return s;
}
