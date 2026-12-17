/* Página de detalhes (wiki): pokemon.html?id=25 */
const el=$("#page");
let P,F=0;
function effectiveness(types){
  const m={};
  for(const a of DB.meta.types){let v=1;for(const d of types)v*=(DB.chart[a]&&DB.chart[a][d])??1;m[a]=v}
  const g=k=>DB.meta.types.filter(a=>m[a]===k);
  return[["4×",g(4)],["2×",g(2)],["½×",g(.5)],["¼×",g(.25)],["0×",g(0)]].filter(x=>x[1].length);
}
function view(){
  const f=P.forms[F],prev=DB.byId[P.id-1],next=DB.byId[P.id+1];
  const fam=DB.list.filter(x=>x.chain!=null&&x.chain===P.chain);
  document.title=`#${pad(P.id)} ${cap(P.name)} · PC Wiki`;
  el.innerHTML=`<h1>#${pad(P.id)} ${esc(cap(P.name))}</h1>
<aside class="infobox card">${spriteHTML(f,P,"big")}
${P.forms.length>1?`<div class="tabs" role="group" aria-label="Formas">${P.forms.map((x,i)=>`<button type="button" data-f="${i}" aria-pressed="${i===F}">${esc(cap(x.name))}</button>`).join("")}</div>`:""}
<div class="chips" style="justify-content:center">${f.types.map(typeBadge).join("")}</div>
<dl><dt>Genus</dt><dd>${esc(P.genus||"—")}</dd><dt>Height</dt><dd>${f.height} m</dd><dt>Weight</dt><dd>${f.weight} kg</dd><dt>Base EXP</dt><dd>${f.baseExp??"—"}</dd>
<dt>Capture rate</dt><dd>${P.captureRate??"—"}</dd><dt>Base happiness</dt><dd>${P.happiness??"—"}</dd><dt>Growth rate</dt><dd>${esc(cap(P.growthRate))}</dd>
<dt>Egg groups</dt><dd>${esc(P.eggGroups.map(cap).join(", ")||"—")}</dd><dt>Habitat</dt><dd>${esc(cap(P.habitat||"—"))}</dd><dt>Color</dt><dd>${esc(cap(P.color))}</dd><dt>Shape</dt><dd>${esc(cap(P.shape))}</dd>
<dt>Generation</dt><dd>${esc(cap(P.generation))}</dd><dt>Category</dt><dd>${esc(cap(P.category))}</dd></dl></aside>
<p>${esc(P.flavor||"")}</p>
<p><button class="btn-w" id="add" type="button">+ Add ${esc(cap(f.name))} to team</button> <a class="btn-w alt" href="pokedex.html?id=${P.id}">Ver na box (PC)</a></p>
<div class="msg" id="msg" role="status" hidden></div>
<h2>Abilities</h2><ul>${f.abilities.map(a=>`<li>${esc(cap(a.name))}${a.hidden?" <small>(hidden)</small>":""}</li>`).join("")||"<li>—</li>"}</ul>
<h2>Base stats</h2>${statsHTML(f)}
<h2>Type effectiveness (damage taken)</h2>${effectiveness(f.types).map(([k,l])=>`<div class="eff"><b>${k}</b>${l.map(typeBadge).join("")}</div>`).join("")||"<p>Neutral a todos os tipos.</p>"}
<h2>Evolution family</h2>${fam.length>1?`<ul class="grid6">${fam.map(x=>`<li class="card"><a href="pokemon.html?id=${x.id}">${spriteHTML(x.forms[0],x)}<br><small>#${pad(x.id)}</small> <b>${esc(cap(x.name))}</b></a></li>`).join("")}</ul>`:"<p>Sem outros membros neste conjunto de dados.</p>"}
<div class="pn">${prev?`<a href="pokemon.html?id=${prev.id}">← #${pad(prev.id)} ${esc(cap(prev.name))}</a>`:"<span></span>"}${next?`<a href="pokemon.html?id=${next.id}">#${pad(next.id)} ${esc(cap(next.name))} →</a>`:"<span></span>"}</div>`;
  el.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{F=+b.dataset.f;view()});
  $("#add").onclick=async()=>{
    const r=await Team.add(f.id),m=$("#msg");m.hidden=false;
    if(r==="login"){m.innerHTML=`Tens de fazer login para adicionar à equipa. <a href="login.html?next=${encodeURIComponent("pokemon.html?id="+P.id)}">Ir para o login</a>`;setTimeout(()=>location.href="login.html?next="+encodeURIComponent("pokemon.html?id="+P.id),1500)}
    else m.textContent=r==="ok"?"Adicionado à equipa! (vê na Party do PC)":r==="dup"?"Já está na equipa.":r==="full"?"Equipa cheia (6).":"Erro ao guardar a equipa.";
  };
}
(async()=>{
  try{await Promise.all([DB.load(),Auth.init()])}catch(e){dbError(el);return}
  renderHeader("");
  P=DB.byId[+new URLSearchParams(location.search).get("id")];
  if(!P){el.innerHTML='<h1>Pokémon não encontrado</h1><p><a href="pokedex.html">Voltar à Pokédex</a></p>';return}
  view();
})();
