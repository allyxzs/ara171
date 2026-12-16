// UI: dashboard escuro verde, vidro, neon lima. Herói = mesa de
// negociação oval com cartões de interesse dos dois lados e a zona de
// acordo no centro; slider de proposta abaixo.
export function paginaHtml(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 171 — Negociação Básica</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;color:#ecfccb;
background:radial-gradient(900px 500px at 12% -10%,#14532d 0,transparent 60%),
radial-gradient(700px 520px at 105% 110%,#1a2e05 0,transparent 55%),#04140a;min-height:100vh}
header{max-width:1180px;margin:0 auto;padding:28px 20px 8px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between}
h1{margin:0;font-size:30px}h1 span{color:#a3e635}.sub{color:#bef264;margin:4px 0 0}
nav{display:flex;gap:8px}nav a{color:#d9f99d;text-decoration:none;border:1px solid #a3e63555;
padding:8px 16px;border-radius:999px;background:#ffffff10;backdrop-filter:blur(8px)}
main{max-width:1180px;margin:0 auto;padding:16px 20px 44px;display:grid;gap:18px}
.vidro{background:linear-gradient(160deg,#ffffff14,#ffffff06);border:1px solid #a3e63533;
border-radius:24px;padding:22px;backdrop-filter:blur(14px);box-shadow:0 18px 40px #0008}
.mesa{position:relative;border:2px solid #a3e63544;border-radius:50%/42%;
padding:34px 30px;background:radial-gradient(closest-side,#a3e63514,transparent)}
.lados{display:grid;grid-template-columns:1fr auto 1fr;gap:18px;align-items:center}
@media(max-width:820px){.lados{grid-template-columns:1fr}}
.cartao{border:1px solid #a3e6352e;border-radius:16px;padding:12px 14px;margin:10px 0;background:#ffffff08}
.cartao b{color:#bef264}.barra{height:9px;border-radius:99px;background:#122b18;margin-top:7px;overflow:hidden}
.barra i{display:block;height:100%;background:linear-gradient(90deg,#65a30d,#a3e635)}
.zona{text-align:center;border:2px dashed #a3e63588;border-radius:50%;width:210px;height:210px;
display:flex;flex-direction:column;justify-content:center;margin:0 auto;background:#a3e63512}
.zona b{font-size:34px;color:#a3e635;text-shadow:0 0 26px #a3e63588}
.zona span{color:#d9f99d;font-size:13px;padding:0 18px}
.grade{display:grid;grid-template-columns:1.15fr .85fr;gap:18px}
@media(max-width:820px){.grade{grid-template-columns:1fr}}
input[type=range]{width:100%;accent-color:#a3e635}
.grande{font-size:56px;font-weight:800;color:#a3e635}
.opcao{border:1px solid #a3e6352a;border-radius:16px;padding:14px;margin-top:12px;background:#ffffff08}
.opcao b{color:#bef264}label{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#a3e635}
</style></head><body>
<header><div><h1>ARA 171 · <span>Negociação Básica</span></h1>
<p class="sub">interesses, propostas e acordos ganha-ganha · 127.0.0.1:1710 · tudo local</p></div>
<nav><a href="#mesa">Mesa</a><a href="#proposta">Proposta</a><a href="#opcoes">Opções</a></nav></header>
<main>
<section class="vidro mesa" id="mesa"><div class="lados">
<div><label id="nomeA">Parte A</label><div id="interessesA"></div></div>
<div class="zona"><span>zona de acordo</span><b id="zona">–</b><span id="zonaTexto"></span></div>
<div><label id="nomeB">Parte B</label><div id="interessesB"></div></div>
</div></section>
<div class="grade">
<section class="vidro" id="proposta"><h2>Simular proposta de preço</h2>
<label>Proposta: <span id="valorProposta">4800</span></label>
<input id="proposta" type="range" min="3000" max="6500" step="50" value="4800">
<p id="leituraProposta"></p><div id="moedas"></div></section>
<section class="vidro" id="opcoes"><h2>Opções ranqueadas</h2>
<div class="grande" id="melhor">–</div><p id="melhorNome"></p><div id="listaOpcoes"></div></section>
</div></main>
<script>
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const entrada={parte_a:'Lia (freelancer)',parte_b:'Cliente',
 interesses:[{nome:'preço justo',peso_a:9,peso_b:8},{nome:'prazo folgado',peso_a:8,peso_b:3},
  {nome:'entrega rápida',peso_a:2,peso_b:9},{nome:'pagamento adiantado',peso_a:7,peso_b:2},
  {nome:'suporte pós-entrega',peso_a:3,peso_b:7}],
 opcoes:[{nome:'preço cheio, prazo curto',atendimento:{'preço justo':1,'prazo folgado':.2,'entrega rápida':1,'pagamento adiantado':.5,'suporte pós-entrega':.4}},
  {nome:'desconto com adiantamento e prazo folgado',atendimento:{'preço justo':.7,'prazo folgado':1,'entrega rápida':.4,'pagamento adiantado':1,'suporte pós-entrega':.8}},
  {nome:'escopo enxuto, entrega em 2 fases',atendimento:{'preço justo':.8,'prazo folgado':.7,'entrega rápida':.7,'pagamento adiantado':.6,'suporte pós-entrega':.6}}],
 preco:{minimo_vendedor:4000,maximo_comprador:5500,proposta:4800},
 concessoes:{inicio_a:6000,inicio_b:3500,rodadas:4,ritmo_a:.18,ritmo_b:.22}};
function cartoes(el,lado){
 $(el).innerHTML=entrada.interesses.map(i=>'<div class="cartao"><b>'+esc(i.nome)+'</b> · peso '+i[lado]+
  '<div class="barra"><i style="width:'+(i[lado]*10)+'%"></i></div></div>').join('');
}
async function simular(){
 entrada.preco.proposta=+$('proposta').value;
 $('valorProposta').textContent=$('proposta').value;
 const r=await fetch('/api/simular',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify(entrada)});
 const d=await r.json();
 if(d.erro){$('leituraProposta').textContent='⚠ '+d.erro;return}
 $('nomeA').textContent=d.parte_a;$('nomeB').textContent=d.parte_b;
 cartoes('interessesA','peso_a');cartoes('interessesB','peso_b');
 $('zona').textContent=d.zona_de_acordo.existe?d.zona_de_acordo.de+'–'+d.zona_de_acordo.ate:'sem zona';
 $('zonaTexto').textContent=d.zona_de_acordo.proposta_na_zona?'proposta dentro ✓':'proposta fora ✗';
 $('leituraProposta').textContent=d.zona_de_acordo.leitura;
 $('moedas').innerHTML=d.moedas_de_troca.map(m=>'<p>🪙 '+esc(m)+'</p>').join('');
 $('melhor').textContent=d.opcoes[0].indice_ganha_ganha+'/100';
 $('melhorNome').textContent='melhor opção: '+d.melhor_opcao;
 $('listaOpcoes').innerHTML=d.opcoes.map(o=>'<div class="opcao"><b>'+esc(o.nome)+'</b> · ganha-ganha '+
  o.indice_ganha_ganha+'<br>'+esc(d.parte_a)+' '+o.satisfacao_a+'% · '+esc(d.parte_b)+' '+o.satisfacao_b+
  '%<br>'+esc(o.leitura)+'</div>').join('');
}
$('proposta').addEventListener('input',simular);
simular();
</script></body></html>`;
}
