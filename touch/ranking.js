window.TouchRank=(()=>{
const modal=document.createElement('dialog');
modal.id='scores';
modal.innerHTML='<header><img src="assets/paralel-isotipo.png" width="42" alt="ParalelVR"><strong></strong><button class="secondary">Cerrar</button></header><h2>Ranking</h2><nav><button>Mejores de las 10</button><button>Últimas partidas</button></nav><ol></ol><footer></footer>';
document.body.append(modal);
const find=s=>modal.querySelector(s);
find('header button').onclick=()=>modal.close();
let game,recent=false,cloud,mode='En este dispositivo';
const cache=new Map(),key=id=>'paralel.touch.v1.'+id;
function read(id){
 if(!cache.has(id)){try{cache.set(id,JSON.parse(localStorage.getItem(key(id)))||[])}catch{cache.set(id,[])}}
 return cache.get(id)
}
function merge(id,items){
 const rows=[...new Map([...read(id),...items].map(r=>[r.id,r])).values()].sort((a,b)=>b.time-a.time).slice(0,10);
 cache.set(id,rows);
 try{localStorage.setItem(key(id),JSON.stringify(rows))}catch{mode='Solo en esta sesión'}
 if(game?.id===id)draw()
}
function draw(){
 const rows=read(game.id).slice();
 if(!recent)rows.sort((a,b)=>b.points-a.points);
 find('strong').textContent=game.name;
 find('h2').textContent=recent?'Últimas partidas':'Ranking';
 modal.querySelectorAll('nav button').forEach((b,i)=>{b.ariaPressed=String(i===Number(recent));b.onclick=()=>{recent=!!i;draw()}});
 const list=find('ol');list.replaceChildren();
 rows.forEach((r,i)=>{
 const li=document.createElement('li');
 for(const v of [i+1,r.alias,new Date(r.time).toLocaleTimeString('es-PE',{hour:'2-digit',minute:'2-digit'}),r.points+' pts']){
 const span=document.createElement('span');span.textContent=v;li.append(span)}
 list.append(li)});
 if(!rows.length)list.textContent='Termina una partida para aparecer aquí.';
 find('footer').textContent=mode
}
function show(g){
 game=g;recent=false;draw();modal.showModal();
 cloud?.load(g.id)
}
function save(g,r,el){
 const row={id:crypto.randomUUID(),alias:r.alias,points:r.score,time:Date.now()};
 merge(g.id,[row]);
 const btn=document.createElement('button');btn.className='secondary';btn.textContent='Ver ranking';btn.onclick=()=>show(g);el.append(btn);
 cloud?.put(g.id,row)
}
return {save,show,merge,connect(c){cloud=c},status(s){mode=s;if(game)draw()}}
})();
