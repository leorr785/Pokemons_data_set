/* Controlos: rato, toque, teclado, pesquisa, equipa */
function select(z,i,quiet){S.zone=z;S.i=i;S.f=0;render();if(!quiet)cur()?sfx.pick():sfx.empty()}
function changeBox(d){S.b=(S.b+d+boxCount())%boxCount();S.f=0;sfx.box();render()}
function toast(t){let e=$("#toast");if(!e){e=document.createElement("div");e.id="toast";e.className="toast";e.setAttribute("role","status");document.body.append(e)}
  e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,2400)}
function nav(k){
  let z=S.zone,i=S.i;
  if(z==="box"){
    let c=i%6,r=(i/6)|0;
    if(k==="ArrowLeft")c=(c+5)%6;
    else if(k==="ArrowRight"){if(c===5){z="party";i=Math.min(r,2)*2}else c++}
    else if(k==="ArrowUp")r=(r+4)%5;
    else if(k==="ArrowDown")r=(r+1)%5;
    if(z==="box")i=r*6+c;
  }else{
    if(k==="ArrowLeft"){if(i%2===0){z="box";i=Math.min(i/2,4)*6+5}else i--}
    else if(k==="ArrowRight"){if(i%2===0)i++}
    else if(k==="ArrowUp")i=(i+4)%6;
    else if(k==="ArrowDown")i=(i+2)%6;
  }
  sfx.move();select(z,i,true);
}
async function addToTeam(){
  const c=cur();if(!c||S.zone!=="box")return;
  const r=await Team.add(c.f.id);
  if(r==="login"){sfx.empty();toast("Faz login para adicionar à equipa…");setTimeout(()=>location.href="login.html?next="+encodeURIComponent("pokedex.html?id="+c.p.id),900);return}
  if(r==="ok"){sfx.pick();toast(cap(c.f.name)+" adicionado à equipa");render()}
  else{sfx.empty();toast(r==="dup"?"Já está na equipa.":r==="full"?"Equipa cheia (6).":"Erro ao guardar a equipa.")}
}
const openDetails=()=>{const c=cur();if(c)location.href="pokemon.html?id="+c.p.id};
$("#grid").addEventListener("click",e=>{const b=e.target.closest(".slot");if(b)select("box",+b.dataset.i)});
$("#grid").addEventListener("dblclick",e=>{if(e.target.closest(".slot"))openDetails()});
$("#party").addEventListener("click",e=>{const b=e.target.closest(".slot");if(b)select("party",+b.dataset.i)});
$("#info").addEventListener("click",async e=>{
  const a=e.target.closest("[data-act]");if(!a)return;const c=cur();if(!c)return;
  if(a.dataset.act==="add")addToTeam();
  else if(a.dataset.act==="rm"){await Team.remove(S.i);sfx.back();render()}
  else{const n=c.p.forms.length;S.f=(S.f+(a.dataset.act==="fn"?1:n-1))%n;sfx.move();render()}
});
$("#who").addEventListener("click",async e=>{if(e.target.id==="lo"){await Auth.logout();sfx.back();render()}});
$("#prev").onclick=()=>changeBox(-1);$("#next").onclick=()=>changeBox(1);
$("#namesBtn").onclick=e=>{const on=document.body.classList.toggle("names");e.currentTarget.setAttribute("aria-pressed",on);sfx.move()};
$("#filterIn").addEventListener("input",e=>applyFilter(e.target.value));
$("#filterIn").addEventListener("keydown",e=>{e.stopPropagation();
  if(e.key==="Enter"){e.target.blur();sfx.pick()}
  if(e.key==="Escape")$("#clr").click()});
$("#clr").onclick=()=>{$("#filterIn").value="";applyFilter("");sfx.back()};
$("#back").onclick=()=>{sfx.back();setTimeout(()=>location.href="index.html",120)};
$("#mute").onclick=e=>{muted=!muted;e.currentTarget.setAttribute("aria-pressed",muted)};
document.addEventListener("keydown",e=>{
  if(e.target.matches("input")||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key;
  if(k.startsWith("Arrow")){e.preventDefault();nav(k)}
  else if(k==="q"||k==="Q"||k==="PageUp")changeBox(-1);
  else if(k==="e"||k==="E"||k==="PageDown")changeBox(1);
  else if(k==="Enter")openDetails();
  else if(k==="a"||k==="A")addToTeam();
  else if(k==="/"||k==="f"||k==="F"){e.preventDefault();$("#filterIn").focus()}
  else if(k==="Escape"||k==="Backspace")$("#back").click();
  else if(k==="m"||k==="M")$("#mute").click();
});
/* Arranque */
(async()=>{
  try{await Promise.all([DB.load(),Auth.init()])}catch(e){dbError($("#ui"));return}
  S.list=DB.list;
  const q=new URLSearchParams(location.search),id=+q.get("id"),s=q.get("q");
  if(s){$("#filterIn").value=s;applyFilter(s)}
  else{
    const idx=DB.list.findIndex(p=>p.id===id);
    if(idx>=0){S.b=(idx/PAGE)|0;S.i=idx%PAGE}
    render();
  }
  $("#grid").querySelector(".slot.sel")?.focus({preventScroll:true});
})();
