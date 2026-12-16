import { executarDemo } from "./demo.ts";

// Gráfico SVG determinístico gerado pelo próprio código a partir da demo.
export function gerarGrafico(): string {
  const r = executarDemo();
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="380" viewBox="0 0 760 380">\n`;
  s += `<rect width="760" height="380" rx="24" fill="#04140a"/>\n`;
  s += `<text x="36" y="52" font-family="sans-serif" font-size="26" font-weight="bold" fill="#ecfccb">ARA 171 · Negociação Básica</text>\n`;
  s += `<text x="36" y="80" font-family="sans-serif" font-size="15" fill="#a3e635">índice ganha-ganha das opções da demo (0–100)</text>\n`;
  r.opcoes.forEach((o, i) => {
    const y = 116 + i * 72;
    const nome = o.nome.length > 34 ? o.nome.slice(0, 33) + "…" : o.nome;
    s += `<text x="36" y="${y}" font-family="sans-serif" font-size="15" fill="#d9f99d">${nome}</text>\n`;
    s += `<rect x="36" y="${y + 10}" width="560" height="24" rx="12" fill="#122b18"/>\n`;
    s += `<rect x="36" y="${y + 10}" width="${Math.round(o.indice_ganha_ganha * 5.6)}" height="24" rx="12" fill="#a3e635"/>\n`;
    s += `<text x="612" y="${y + 29}" font-family="sans-serif" font-size="20" font-weight="bold" fill="#f7fee7">${o.indice_ganha_ganha}</text>\n`;
  });
  s += `<text x="36" y="352" font-family="sans-serif" font-size="14" fill="#84cc16">zona de acordo de preço: ${r.zona_de_acordo.de}–${r.zona_de_acordo.ate} · proposta ${r.zona_de_acordo.proposta}</text>\n`;
  s += `</svg>\n`;
  return s;
}
