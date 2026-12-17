/* Login / registo (modo demo: dados no localStorage) */
const next=safeNext(new URLSearchParams(location.search).get("next"));
let mode="login";
function view(msg=""){
  const reg=mode==="register";
  $("#page").innerHTML=`<div class="auth card"><h1>${reg?"Criar conta":"Login"}</h1>
<p class="msg" style="margin-top:0"><small>Modo demo: as contas e equipas ficam guardadas apenas neste browser.</small></p>
<form id="f" novalidate><label for="u">Username</label><input id="u" autocomplete="username" required>
${reg?'<label for="e">Email</label><input id="e" type="email" autocomplete="email" required>':""}
<label for="p">Password</label><input id="p" type="password" autocomplete="${reg?"new-password":"current-password"}" required>
<p class="err" id="err" role="alert">${esc(msg)}</p>
<div class="row"><button class="btn-w" type="submit">${reg?"Registar":"Entrar"}</button><button class="btn-w alt" type="button" id="sw">${reg?"Já tenho conta":"Criar conta"}</button></div></form></div>`;
  $("#sw").onclick=()=>{mode=reg?"login":"register";view()};
  $("#u").focus();
  $("#f").onsubmit=async e=>{
    e.preventDefault();
    const err=reg?await Auth.register($("#u").value,$("#e").value,$("#p").value):await Auth.login($("#u").value,$("#p").value);
    if(err){$("#err").textContent=err;return}
    location.href=next;
  };
}
(async()=>{
await Auth.init();renderHeader("login");
if(Auth.user()){$("#page").innerHTML=`<div class="auth card"><h1>Sessão iniciada</h1><p>Olá, <b>${esc(Auth.user())}</b>.</p><p><a class="btn-w" href="${esc(next)}">Continuar</a></p></div>`}
else view();
})();
