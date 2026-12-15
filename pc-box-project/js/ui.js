/* ============ Formato dos dados ============
   Formato esperado (troca quando tiveres a base de dados):
   PC.load({ boxes:[{name:"Box 1", slots:[mon|null ×30]}], party:[mon|null ×6] })
   mon = { name, level, nature, ability, moves:[…], sprite?:"data:image/png;base64,…", hue?:0-360 }          */

/* ============ Render ============ */
const monHTML=m=>m.sprite?`<img class="spr" src="${esc(m.sprite)}" alt="">`:`<span class="mon" style="--h:${+m.hue||200}"></span>`;
const cur=()=>S.zone==="box"?S.boxes[S.b]?.slots[S.i]:S.party[S.i];
function slotHTML(m,z,i){
  const sel=S.zone===z&&S.i===i,dim=S.q&&(!m||!m.name.toLowerCase().includes(S.q));
  return`<button class="slot${sel?" sel":""}${dim?" dim":""}" data-z="${z}" data-i="${i}" role="gridcell" aria-label="${m?esc(m.name)+", nível "+esc(m.level):"Vazio"}">${m?monHTML(m)+`<small>${esc(m.level)}</small><em>${esc(m.name)}</em>`:""}</button>`;
}
function render(){
  const bx=S.boxes[S.b]||{name:"—",slots:[]};
  $("#boxname").textContent=bx.name;
  $("#grid").innerHTML=Array.from({length:30},(_,i)=>slotHTML(bx.slots[i],"box",i)).join("");
  $("#party").innerHTML=Array.from({length:6},(_,i)=>slotHTML(S.party[i],"party",i)).join("");
  const m=cur();
  $("#ring").innerHTML=m?monHTML(m):"";
  $("#nm").textContent=m?m.name:"—";$("#lv").textContent=m?"Lv."+m.level:"";
  $("#nat").textContent=m?m.nature:"";$("#abi").textContent=m?m.ability:"";
  $("#mov").innerHTML=m?(m.moves||[]).map(esc).join("<br>"):"";
}
const PC={load(d){S.boxes=d.boxes||[];S.party=d.party||[];S.b=0;S.i=0;S.zone="box";render()}};
window.PC=PC;
