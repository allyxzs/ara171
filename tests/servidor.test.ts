import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";
import { entradaDemo } from "../src/demo.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((r) => servidor.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => servidor.close());

test("health no formato do padrão ARA", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara171", porta: 1710 });
});

test("página traz a mesa de negociação", async () => {
  const r = await fetch(`${base}/`);
  assert.equal(r.status, 200);
  assert.match(await r.text(), /zona de acordo/);
});

test("demo e POST simular", async () => {
  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.ok(demo.melhor_opcao);
  const r = await fetch(`${base}/api/simular`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(entradaDemo()),
  });
  assert.equal(r.status, 200);
  const dados = await r.json();
  assert.equal(dados.zona_de_acordo.proposta_na_zona, true);
});

test("erros: método errado, JSON quebrado, rota desconhecida", async () => {
  assert.equal((await fetch(`${base}/api/simular`)).status, 405);
  const quebrado = await fetch(`${base}/api/simular`, { method: "POST", body: "{ops" });
  assert.equal(quebrado.status, 400);
  assert.equal((await fetch(`${base}/nada`)).status, 404);
});
