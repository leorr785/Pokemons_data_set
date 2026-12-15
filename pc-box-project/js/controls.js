/* ============ Interação ============ */
function select(z,i,quiet){
  S.zone=z;S.i=i;render();
  if(!quiet)cur()?sfx.pick():sfx.empty();
}
function changeBox(d){
  if(!S.boxes.length)return;
  S.b=(S.b+d+S.boxes.length)%S.boxes.length;sfx.box();render();
}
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
$("#grid").addEventListener("click",e=>{const b=e.target.closest(".slot");if(b)select("box",+b.dataset.i)});
$("#party").addEventListener("click",e=>{const b=e.target.closest(".slot");if(b)select("party",+b.dataset.i)});
$("#prev").onclick=()=>changeBox(-1);$("#next").onclick=()=>changeBox(1);
$("#namesBtn").onclick=e=>{const on=document.body.classList.toggle("names");e.currentTarget.setAttribute("aria-pressed",on);sfx.move()};
$("#filterBtn").onclick=()=>{const i=$("#filterIn");i.hidden=!i.hidden;$("#filterBtn").hidden=!i.hidden;sfx.move();if(!i.hidden)i.focus()};
$("#filterIn").addEventListener("input",e=>{S.q=e.target.value.trim().toLowerCase();render()});
$("#filterIn").addEventListener("keydown",e=>{
  e.stopPropagation();
  if(e.key==="Escape"||e.key==="Enter"){if(e.key==="Escape"){e.target.value="";S.q="";render()}e.target.hidden=true;$("#filterBtn").hidden=false;$("#filterBtn").focus()}
});
