/* Componentes partilhados: cabeçalho wiki, badges de tipo, barras de stats, sprites */
const STATS=[["hp","HP"],["attack","Atk"],["defense","Def"],["sp_attack","SpA"],["sp_defense","SpD"],["speed","Spe"]];
const HUES={black:250,blue:215,brown:25,gray:210,green:125,pink:320,purple:275,red:0,white:60,yellow:50};
const typeBadge=t=>`<span class="tb t-${esc(String(t).toLowerCase())}">${esc(t)}</span>`;
function statsHTML(f){
  const tot=STATS.reduce((a,[k])=>a+f.stats[k],0);
  return STATS.map(([k,l])=>{const v=f.stats[k];
    return`<div class="stat"><span>${l}</span><span class="bar"><i style="width:${Math.min(100,v/1.8)}%;background:hsl(${Math.min(v,150)*.9} 70% 50%)"></i></span><b>${v}</b></div>`}).join("")
    +`<div class="stat tot"><span>Total</span><span></span><b>${tot}</b></div>`;
}
function spriteHTML(f,p,cls=""){
  const h=HUES[p.color]??200;
  return f&&f.sprite?`<img class="spr ${cls}" src="${esc(f.sprite)}" alt="${esc(cap(p.name))}" loading="lazy" data-h="${h}">`
    :`<span class="mon" style="--h:${h}"></span>`;
}
document.addEventListener("error",e=>{const t=e.target;
  if(t.tagName==="IMG"&&t.classList.contains("spr")){const s=document.createElement("span");s.className="mon";s.style.setProperty("--h",t.dataset.h||200);t.replaceWith(s)}},true);
function renderHeader(active){
  const u=Auth.user();
  document.body.insertAdjacentHTML("afterbegin",`<header class="wk-head"><a class="brand" href="index.html">PC Wiki</a>
<nav><a href="index.html"${active==="home"?' aria-current="page"':""}>Home</a><a href="pokedex.html">Pokédex (PC)</a>${u?`<span class="who">${esc(u)}</span><button id="logout" type="button">Logout</button>`:`<a href="login.html"${active==="login"?' aria-current="page"':""}>Login</a>`}</nav>
<form class="wk-search" action="pokedex.html"><input name="q" placeholder="Search name, #id, type…" aria-label="Search"><button>Go</button></form></header>`);
  $("#logout")?.addEventListener("click",async()=>{await Auth.logout();location.reload()});
}
const safeNext=n=>/^[\w-]+\.html(\?[\w=&%.\-]*)?$/.test(n||"")?n:"pokedex.html";
