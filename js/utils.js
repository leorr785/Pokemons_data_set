/* Helpers partilhados */
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(3,"0");
const cap=s=>String(s||"").replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase());
