/* Home (wiki): PC clicável → Pokédex */
Auth.init().then(()=>renderHeader("home"));
let booting=false;
function boot(){
  if(booting)return;booting=true;sfx.boot();$("#room").classList.add("booting");
  setTimeout(()=>location.href="pokedex.html",700);
}
$("#term").onclick=boot;
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.target.closest("input,a,button")){boot()}});
$("#mute").onclick=e=>{muted=!muted;e.currentTarget.setAttribute("aria-pressed",muted)};
(async()=>{
  const el=$("#home");
  try{await DB.load()}catch(e){dbError(el);return}
  const forms=DB.list.reduce((n,p)=>n+p.forms.length,0);
  const gens=DB.meta.generations?DB.meta.generations.map(g=>"Gen "+g).join(", "):"todas";
  const rnd=[...DB.list].sort(()=>Math.random()-.5).slice(0,6);
  el.innerHTML=`<h1>Bem-vindo à PC Wiki</h1>
<p>Uma wiki de Pokémon com uma Pokédex em forma de <b>PC de armazenamento</b>. Clica no computador acima para abrir a box: os Pokémon aparecem por ordem de número e todos os stats surgem no ecrã do PC. Cada Pokémon tem também a sua página de detalhes.</p>
<p class="card"><b>${DB.list.length}</b> Pokémon · <b>${forms}</b> formas · gerações: ${esc(gens)} · dados de ${DB.source==="mysql"?"MySQL (ao vivo)":"data/pokedex.json"} · ${esc(DB.meta.generated)}</p>
<h2>Pokémon em destaque</h2>
<ul class="grid6">${rnd.map(p=>`<li class="card"><a href="pokemon.html?id=${p.id}">${spriteHTML(p.forms[0],p)}<br><small>#${pad(p.id)}</small> <b>${esc(cap(p.name))}</b></a></li>`).join("")}</ul>
<h2>Procurar por tipo</h2>
<div class="chips">${DB.meta.types.map(t=>`<a href="pokedex.html?q=${encodeURIComponent(t.toLowerCase())}">${typeBadge(t)}</a>`).join("")}</div>
<h2>Como funciona</h2>
<ul><li><b>Pokédex (PC):</b> setas para mover, Q/E para mudar de box, Enter abre os detalhes, <kbd>/</kbd> pesquisa.</li>
<li><b>Equipa (Party):</b> com login, adiciona Pokémon ao painel Party (máx. 6).</li></ul>`;
})();
