/* ============ Som (Web Audio, sem ficheiros) ============ */
let ac,muted=false;
function tone(f,d=.07,t="square",v=.045,w=0){
  if(muted)return;
  try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();
  const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+w;
  o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);
  o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d+.02);}catch(e){}
}
const sfx={
  move:()=>tone(660,.04),
  pick:()=>{tone(880,.06);tone(1320,.09,"square",.045,.06)},
  empty:()=>tone(200,.09,"sawtooth",.03),
  box:()=>{tone(520,.05);tone(780,.06,"square",.045,.05)},
  back:()=>{tone(440,.07);tone(330,.1,"square",.045,.07)},
  boot:()=>[262,330,392,523,660].forEach((f,i)=>tone(f,.12,"square",.045,i*.09))
};
