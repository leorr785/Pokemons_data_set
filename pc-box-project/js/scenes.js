/* ============ Transições entre cenas ============ */
let inUI=false,busy=false;
function start(){
  if(inUI||busy)return;busy=true;sfx.boot();
  $("#room").classList.add("booting");
  setTimeout(()=>{
    $("#room").hidden=true;$("#ui").hidden=false;$("#ui").classList.add("open");
    inUI=true;busy=false;
    if(!S.boxes.length)PC.load(mock());
    $("#grid").querySelector(".slot")?.focus({preventScroll:true});
  },650);
}
function leave(){
  if(!inUI)return;sfx.back();inUI=false;
  $("#ui").hidden=true;$("#ui").classList.remove("open");
  $("#room").hidden=false;$("#room").classList.remove("booting");$("#term").focus();
}
$("#term").onclick=start;$("#back").onclick=leave;
$("#mute").onclick=e=>{muted=!muted;e.currentTarget.setAttribute("aria-pressed",muted);e.currentTarget.setAttribute("aria-label",muted?"Som desligado":"Som ligado")};

document.addEventListener("keydown",e=>{
  if(!inUI){if(e.key==="Enter"||e.key===" "){e.preventDefault();start()}return}
  if(e.target.matches("input"))return;
  const k=e.key;
  if(k.startsWith("Arrow")){e.preventDefault();nav(k)}
  else if(k==="q"||k==="Q"||k==="PageUp")changeBox(-1);
  else if(k==="e"||k==="E"||k==="PageDown")changeBox(1);
  else if(k==="Escape"||k==="Backspace")leave();
  else if(k==="f"||k==="F"){e.preventDefault();$("#filterBtn").click()}
  else if(k==="m"||k==="M")$("#mute").click();
});
