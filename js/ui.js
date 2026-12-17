/* Interface PC: estado + renderização. Os dados vêm de DB (data/pokedex.json) e a Party é a equipa do utilizador. */
const PAGE=30;
const S={list:[],b:0,zone:"box",i:0,f:0,q:""};
const boxCount=()=>Math.max(1,Math.ceil(S.list.length/PAGE));
const boxMons=()=>Array.from({length:PAGE},(_,i)=>S.list[S.b*PAGE+i]||null);
const party=()=>Team.get().map(id=>id?DB.formById[id]||null:null);
function cur(){
  if(S.zone==="box"){const p=boxMons()[S.i];return p?{p,f:p.forms[S.f]||p.forms[0]}:null}
  return party()[S.i]||null;
}
function slotHTML(c,z,i){
  const sel=S.zone===z&&S.i===i;
  const label=c?`#${c.p.id} ${cap(c.p.name)}`:"Empty";
  return`<button class="slot${sel?" sel":""}${z==="party"?" party":""}" data-z="${z}" data-i="${i}" role="gridcell" aria-label="${esc(label)}">${
    c?spriteHTML(c.f,c.p)+(z==="box"?`<small>${pad(c.p.id)}</small>`:"")+`<em>${esc(cap(c.p.name))}</em>`:""}</button>`;
}
function infoHTML(c){
  if(!c)return`<div class="bar nameplate"><span>—</span></div><p class="flavor">${S.zone==="box"&&S.q&&!S.list.length?"No results for “"+esc(S.q)+"”.":"Empty slot."}</p>`;
  const{p,f}=c,many=S.zone==="box"&&p.forms.length>1,kv=(k,v)=>`<dt>${k}</dt><dd>${v}</dd>`;
  return`<div class="bar nameplate"><span>#${pad(p.id)} ${esc(cap(f.name))}</span></div>
<div class="tags">${f.types.map(typeBadge).join("")}</div>
${many?`<div class="formsw"><button data-act="fp" aria-label="Forma anterior">◀</button><span>Form ${S.f+1}/${p.forms.length}</span><button data-act="fn" aria-label="Forma seguinte">▶</button></div>`:""}
<div class="bar lab">Abilities</div><div class="val">${f.abilities.map(a=>esc(cap(a.name))+(a.hidden?' <em class="hid">(hidden)</em>':"")).join("<br>")||"—"}</div>
<div class="bar lab">Stats</div><div class="val">${statsHTML(f)}</div>
<div class="bar lab">Info</div><dl class="val kv">${kv("Genus",esc(p.genus||"—"))}${kv("Height",f.height+" m")}${kv("Weight",f.weight+" kg")}${kv("Base EXP",f.baseExp??"—")}${kv("Capture",p.captureRate??"—")}${kv("Happiness",p.happiness??"—")}${kv("Growth",esc(cap(p.growthRate)))}${kv("Egg groups",esc(p.eggGroups.map(cap).join(", ")||"—"))}${kv("Habitat",esc(cap(p.habitat||"—")))}${kv("Generation",esc(cap(p.generation)))}${kv("Category",esc(cap(p.category)))}</dl>
<p class="flavor">${esc(p.flavor||"")}</p>
<div class="acts"><a class="btn" href="pokemon.html?id=${p.id}">Details</a>${S.zone==="box"?'<button class="btn" data-act="add">+ Team</button>':'<button class="btn alt" data-act="rm">Remove</button>'}</div>`;
}
function render(){
  $("#boxname").textContent=(S.q?"Results ":"Box ")+(S.b+1)+"/"+boxCount()+(S.q?" ("+S.list.length+")":"");
  $("#grid").innerHTML=boxMons().map((p,i)=>slotHTML(p?{p,f:p.forms[0]}:null,"box",i)).join("");
  const pt=party();
  $("#party").innerHTML=pt.map((c,i)=>slotHTML(c,"party",i)).join("");
  const c=cur();
  $("#ring").innerHTML=c?spriteHTML(c.f,c.p):"";
  $("#info").innerHTML=infoHTML(c);
  const u=Auth.user();
  $("#who").innerHTML=u?`Team of <b>${esc(u)}</b> · <button id="lo" type="button">Logout</button>`:`<a href="login.html?next=pokedex.html">Login</a> to build a team`;
}
function applyFilter(q){
  S.q=q.trim().toLowerCase().replace(/^#/,"");
  S.list=!S.q?DB.list:DB.list.filter(p=>p.name.toLowerCase().includes(S.q)||String(p.id)===S.q||p.forms[0].types.some(t=>t.toLowerCase().startsWith(S.q)));
  S.b=0;S.i=0;S.f=0;S.zone="box";render();
}
