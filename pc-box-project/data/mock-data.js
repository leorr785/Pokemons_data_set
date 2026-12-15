/* Dados de teste. Substitui por dados reais da tua base de dados (ver README). */
function mock(){
  const n=["Bulbasaur","Charmander","Squirtle","Pikachu","Eevee","Gengar","Snorlax","Dratini","Mareep","Togepi","Geodude","Abra","Machop","Vulpix","Psyduck","Meowth"];
  const nat=["Adamant","Timid","Jolly","Modest","Calm","Bold"],mv=["Tackle","Ember","Water Gun","Thunderbolt","Quick Attack","Shadow Ball","Rest","Dragon Rage"];
  const mk=i=>({name:n[i%n.length],level:5+(i*7)%60,nature:nat[i%6],ability:["Overgrow","Blaze","Torrent","Static"][i%4],moves:[0,1,2,3].map(k=>mv[(i+k*3)%mv.length]),hue:(i*47)%360});
  const fill=(c,off)=>Array.from({length:30},(_,i)=>i<c&&(i%7!==3)?mk(i+off):null);
  return{boxes:[{name:"Box 1",slots:fill(16,0)},{name:"Box 2",slots:fill(7,5)},{name:"Box 3",slots:fill(0,0)}],
         party:[mk(3),mk(9),mk(1),mk(12),null,null]};
}
