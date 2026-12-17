/* Dados (data/pokedex.json, gerado a partir da BD) + utilizadores e equipa (localStorage, modo demo) */
const DB={list:[],byId:{},formById:{},chart:{},meta:{},
  async load(){
    /* 1.º tenta o MySQL (api/pokedex.php); se não existir/falhar, usa data/pokedex.json */
    let d=null;DB.source="json";
    try{const r=await fetch("api/pokedex.php");if(r.ok){const j=await r.json();if(j&&j.ok&&Array.isArray(j.pokemon)&&j.pokemon.length){d=j;DB.source="mysql"}}}catch(e){}
    if(!d){
      const r=await fetch("data/pokedex.json");
      if(!r.ok)throw new Error("HTTP "+r.status);
      d=await r.json();
    }
    DB.meta=d;DB.list=d.pokemon;DB.chart=d.typeChart;
    d.pokemon.forEach(p=>{DB.byId[p.id]=p;p.forms.forEach(f=>{DB.formById[f.id]={p,f}})});
    return DB;
  }};
function dbError(el){el.innerHTML='<p class="err">Não foi possível carregar <code>data/pokedex.json</code>. Se abriste o ficheiro diretamente (file://), usa um servidor local: <code>python3 -m http.server</code> e abre <code>http://localhost:8000</code>.</p>'}

const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
async function sha(t){try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
  catch(e){let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return"x"+h}}

/* Utilizadores e equipa (tabelas user / team / team_pokemon_form).
   Se existir backend PHP (api/*.php, ex.: Hostinger) usa MySQL; caso contrário usa localStorage (modo demo). */
const API={on:false,err:"",
  async call(file,action,body){
    const o={credentials:"same-origin"};
    if(body){o.method="POST";o.headers={"Content-Type":"application/json"};o.body=JSON.stringify(body)}
    const r=await fetch(`api/${file}.php?action=${action}`,o);
    return await r.json();
  }};
let _u=null,_t=Array(6).fill(null),_init=null;
const Auth={
  init(){return _init||(_init=(async()=>{
    try{
      const j=await API.call("auth","me");
      if(j&&j.ok){API.on=true;_u=j.user?j.user.username:null;if(_u)await Team.load();return}
      API.err=(j&&j.error)||"";
    }catch(e){}
    _u=LS.get("pc_session",null);_t=Team.local();
    if(API.err)console.warn("Backend indisponível, modo demo:",API.err);
  })())},
  user(){return _u},
  async register(u,e,p){
    u=u.trim();e=e.trim().toLowerCase();
    if(!/^[\w.-]{3,30}$/.test(u))return"Username: 3 a 30 caracteres (letras, números, . _ -).";
    if(!/^\S+@\S+\.\S+$/.test(e))return"Email inválido.";
    if(p.length<6)return"Password: mínimo 6 caracteres.";
    if(API.on){
      const j=await API.call("auth","register",{username:u,email:e,password:p});
      if(!j.ok)return j.error;_u=j.user.username;await Team.load();return null;
    }
    const us=LS.get("pc_users",{});
    if(us[u.toLowerCase()])return"Esse username já existe.";
    if(Object.values(us).some(x=>x.email===e))return"Esse email já está registado.";
    us[u.toLowerCase()]={username:u,email:e,hash:await sha(p),created:new Date().toISOString()};
    if(!LS.set("pc_users",us)||!LS.set("pc_session",u))return"Não foi possível guardar (localStorage bloqueado).";
    _u=u;_t=Team.local();return null;
  },
  async login(u,p){
    if(API.on){
      const j=await API.call("auth","login",{username:u.trim(),password:p});
      if(!j.ok)return j.error;_u=j.user.username;await Team.load();return null;
    }
    const x=LS.get("pc_users",{})[u.trim().toLowerCase()];
    if(!x||x.hash!==await sha(p))return"Credenciais inválidas.";
    LS.set("pc_session",x.username);_u=x.username;_t=Team.local();return null;
  },
  async logout(){
    if(API.on){try{await API.call("auth","logout",{})}catch(e){}}
    else try{localStorage.removeItem("pc_session")}catch(e){}
    _u=null;_t=Array(6).fill(null);
  }
};
const Team={
  key(){return"pc_team_"+(_u||"").toLowerCase()},
  local(){const t=LS.get(this.key(),[]);return Array.from({length:6},(_,i)=>t[i]??null)},
  async load(){if(API.on){const j=await API.call("team","get");_t=j.ok?j.team:Array(6).fill(null)}},
  get(){return[..._t]},
  async add(fid){
    if(!_u)return"login";
    if(_t.includes(fid))return"dup";
    if(_t.indexOf(null)<0)return"full";
    if(API.on){
      const j=await API.call("team","add",{form_id:fid});
      if(j.ok){_t=j.team;return"ok"}
      return j.code==="dup"||j.code==="full"||j.code==="login"?j.code:"error";
    }
    const t=this.local();t[t.indexOf(null)]=fid;LS.set(this.key(),t);_t=t;return"ok";
  },
  async remove(slot){
    if(API.on){const j=await API.call("team","remove",{slot});if(j.ok)_t=j.team;return}
    const t=this.local();t[slot]=null;LS.set(this.key(),t);_t=t;
  }
};
