/* ============ Utilitários e estado ============ */
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const S={boxes:[],party:[],b:0,zone:"box",i:0,q:""};
