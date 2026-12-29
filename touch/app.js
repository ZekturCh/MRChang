/* Demo local de seis juegos. No registra participantes ni requiere conexión. */
(function(){
  'use strict';
  const C=window.PARALEL_CONTENT,E=window.ParalelEngines,A=window.ParalelArt;
  const $=s=>document.querySelector(s),app=$('#app');
  let current=null,round=null,tick=null,animation=null,abort=null,version=0,soundOn=false,audio=null;
  let timeouts=new Set(),capture=new URLSearchParams(location.search).get('capture')==='1',lastTouchCommit=-Infinity;
  const colors={cyan:'#39d9ee',violet:'#b7a0ff',pink:'#ed4da8',orange:'#ffac55',lime:'#bcf17e'};
  document.documentElement.style.setProperty('--cyan',C.brand.cyan);
  document.documentElement.style.setProperty('--magenta',C.brand.magenta);
  function safe(s){return String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));}
  function later(fn,ms){const v=version;const id=setTimeout(()=>{timeouts.delete(id);if(v===version)fn();},ms);timeouts.add(id);return id;}
  function clean(){version++;clearInterval(tick);tick=null;cancelAnimationFrame(animation);animation=null;for(const id of timeouts)clearTimeout(id);timeouts.clear();abort?.abort();abort=new AbortController();document.querySelectorAll('.drag-ghost').forEach(x=>x.remove());}
  function listen(el,event,fn,options={}){
    const opts={...options,signal:abort.signal};
    if(event!=='click'){el.addEventListener(event,fn,opts);return;}
    bindTap(el,fn,opts);
  }
  function bindTap(el,fn,opts={}){
    // Touch taps must keep working after a drag that suppresses compatibility mouse events.
    let touch=null,lastTouch=-Infinity;
    el.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touch={id:e.pointerId,x:e.clientX,y:e.clientY};},opts);
    el.addEventListener('pointercancel',()=>{touch=null;},opts);
    el.addEventListener('pointerup',e=>{
      if(e.pointerType!=='touch'||!touch||touch.id!==e.pointerId)return;
      const start=touch;touch=null;
      if(el.disabled||Math.hypot(e.clientX-start.x,e.clientY-start.y)>12)return;
      lastTouch=performance.now();lastTouchCommit=lastTouch;e.preventDefault();fn(e);
    },opts);
    el.addEventListener('click',e=>{if(el.disabled||(e.detail!==0&&performance.now()-lastTouch<700))return;fn(e);},opts);
  }
  function announce(s){$('#announcer').textContent=s;}
  function beep(good=true){if(!soundOn)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.type='sine';o.frequency.setValueAtTime(good?660:190,audio.currentTime);o.frequency.exponentialRampToValueAtTime(good?990:140,audio.currentTime+.1);g.gain.setValueAtTime(.06,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.16);o.start();o.stop(audio.currentTime+.17);}catch{}}
  function feedback(s,good=true){const el=$('#feedback');if(el)el.textContent=s;announce(s);beep(good);}
  function score(n){round.score=Math.max(0,n);$('#stat-score').textContent=round.score;}
  function detail(s){$('#stat-detail').textContent=s;}
  function isPlaying(){return round?.status==='playing';}
  function clockText(n){const v=Math.ceil(n);return `${Math.floor(v/60).toString().padStart(2,'0')}:${(v%60).toString().padStart(2,'0')}`;}
  function updateTime(){if(!round?.clock)return;$('#stat-time').textContent=clockText(round.clock.remaining);$('.stat.time').classList.toggle('urgent',round.clock.remaining<=7);$('#time-progress').style.width=`${round.clock.remaining/current.duration*100}%`;if(round.clock.expired&&isPlaying())finish(false);}
  function nav(id){if(location.hash.slice(1)!==id){location.hash=id;return;}open(id);}
  function open(id){
    clean();round=null;current=C.games.find(x=>x.id===id)||null;
    if(!current){home();return;}
    const labels={memoria:'PARES',trivia:'ACIERTOS',reflejos:'TOQUES',rompecabezas:'PIEZAS',punteria:'ACIERTOS',frutas:'CORTES'};
    app.innerHTML=`<section class="game-shell" aria-label="${safe(current.name)}"><div class="game-heading"><div><div class="eyebrow">${current.number} / TOUCH</div><h1>${safe(current.name)}</h1></div><div class="game-controls"><button class="secondary" id="menu-button">Juegos</button><button class="secondary" id="restart-button">Reiniciar</button><button class="secondary" id="pause-button" disabled>Pausar</button></div></div><div class="stats"><div class="stat"><span>PUNTOS</span><b id="stat-score">0</b></div><div class="stat time"><span>TIEMPO</span><b id="stat-time">${clockText(current.duration)}</b></div><div class="stat"><span>${labels[current.id]}</span><b id="stat-detail">0</b></div><div class="progress-track"><i id="time-progress"></i></div></div><div class="arena"><div class="game-board" id="game-board"></div><div class="intro"><div class="intro-art">${A.icon(current.icon,colors[current.color])}</div><div class="eyebrow">${safe(current.action)}</div><h2>${safe(current.verb)}</h2><p>${safe(current.description)}</p><input id="alias" placeholder="Alias opcional" aria-label="Alias opcional" maxlength="14" autocomplete="off"><button class="primary" id="start-button">Comenzar</button><button class="secondary" id="history">Ranking</button><small>Una persona por turno · ${current.duration} segundos</small></div></div><div class="game-instruction"><span>${safe(current.action)}</span><span class="feedback" id="feedback" aria-live="polite"></span></div></section>`;
    listen($('#menu-button'),'click',()=>nav(''));
    listen($('#restart-button'),'click',start);
    listen($('#pause-button'),'click',pause);
    listen($('#start-button'),'click',start);listen($('#history'),'click',()=>TouchRank.show(current));
    document.title=`${current.name} | ParalelVR`;
  }
  function home(){
    document.title='ParalelVR | Juegos touch';
    app.innerHTML=`<section class="hub"><div class="hub-copy"><span class="demo-note"><i></i> DEMO JUGABLE</span><div class="eyebrow">TU MARCA SE JUEGA</div><h1>Tu marca.<br><span>En juego.</span></h1><p class="lead">Toca, descubre y vuelve a intentarlo.<br>Seis experiencias. Una acción para empezar.</p><div class="offer"><strong>Elige 2 juegos para tu evento.</strong><span>S/ 1,500 + IGV · Pantalla y equipos incluidos.<br>Hasta 6 h sin personal o 4 h con personal.<br>Extensiones con costo adicional.</span></div></div><div class="game-grid">${C.games.map(g=>`<button class="game-card" data-game="${g.id}" style="--accent:${colors[g.color]}"><span class="card-number">${g.number} / TOUCH</span><span class="arrow">↗</span><span class="mini-art">${A.icon(g.icon,colors[g.color])}</span><h2>${safe(g.name)}</h2><p>${safe(g.action)}</p></button>`).join('')}</div></section>`;
    for(const b of app.querySelectorAll('[data-game]'))listen(b,'click',()=>nav(b.dataset.game));
  }
  function start(){
    if(!current)return;
    const game=current;clean();current=game;
    round={alias:document.getElementById('alias')?.value.trim()||'Invitado',status:'playing',score:0,hits:0,mistakes:0,clock:new E.RoundClock(current.duration)};
    $('.intro')?.remove();$('.result')?.remove();$('.pause-overlay')?.remove();$('#game-board').innerHTML='';$('#feedback').textContent='';
    $('#pause-button').disabled=false;$('#pause-button').textContent='Pausar';
    // Navigation listeners are rebound after cleanup so a restart never accumulates handlers.
    listen($('#menu-button'),'click',()=>nav(''));listen($('#restart-button'),'click',start);listen($('#pause-button'),'click',pause);
    score(0);detail('0');updateTime();
    ({memoria:memory,trivia,reflejos:reaction,rompecabezas:puzzle,punteria:targets,frutas:fruits})[current.id]();
    tick=setInterval(()=>{if(isPlaying())updateTime();},100);
  }
  function pause(){
    if(!round||round.status==='finished')return;
    if(isPlaying()){
      round.status='paused';round.clock.pause();$('#pause-button').textContent='Continuar';
      const el=document.createElement('div');el.className='pause-overlay';el.innerHTML='<h2>Una pausa.</h2><button class="primary">Continuar jugando</button>';$('.arena').append(el);listen(el.querySelector('button'),'click',pause);
    }else if(round.status==='paused'){round.clock.resume();round.status='playing';$('.pause-overlay')?.remove();$('#pause-button').textContent='Pausar';}
  }
  function finish(completed=false){
    if(!round||round.status==='finished')return;
    round.clock.pause();round.status='finished';clearInterval(tick);cancelAnimationFrame(animation);for(const id of timeouts)clearTimeout(id);timeouts.clear();
    document.querySelectorAll('.drag-ghost').forEach(x=>x.remove());$('#pause-button').disabled=true;
    const title=completed?'¡Reto completado!':'¡Buena partida!';
    const summaries={memoria:()=>`${round.engine.pairs} parejas · ${round.engine.moves} movimientos`,trivia:()=>`${round.hits} respuestas correctas de ${round.questions.length}`,reflejos:()=>`${round.hits} aciertos · ${round.mistakes} toques fuera de objetivo`,rompecabezas:()=>`${round.placed.size} de 9 piezas en su lugar`,punteria:()=>`${round.hits} blancos alcanzados`,frutas:()=>`${round.hits} frutas cortadas`};
    const el=document.createElement('div');el.className='result';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Resultado de la partida');
    el.innerHTML=`<div class="result-check">✓</div><h2>${title}</h2><div class="big-score">${round.score}</div><div class="score-label">PUNTOS</div><p>${summaries[current.id]()}</p><div class="result-actions"><button class="primary" id="again-button">Volver a jugar</button><button class="secondary" id="result-menu">Elegir otro juego</button></div>`;
    $('.arena').append(el);TouchRank.save(current,round,el);listen($('#again-button'),'click',start);listen($('#result-menu'),'click',()=>nav(''));$('#again-button').focus({preventScroll:true});announce(`${title} ${round.score} puntos.`);
  }
  function floatScore(x,y,s){const el=document.createElement('span');el.className='floating-score';el.textContent=s;el.style.left=x+'px';el.style.top=y+'px';$('.arena').append(el);later(()=>el.remove(),850);}
  function memory(){
    round.engine=new E.MemoryRound(C.memory);const m=round.engine;
    $('#game-board').innerHTML=`<div class="memory-grid">${m.deck.map((d,i)=>`<button class="memory-card" data-index="${i}" data-pair="${d.pair}" aria-label="Carta ${i+1}, boca abajo" aria-pressed="false" style="--item-color:${d.color}"><span class="card-inner"><span class="face back"><img src="assets/paralel-isotipo.png" alt=""></span><span class="face front"><span class="icon">${A.icon(d.icon,d.color)}</span><small>${safe(d.name)}</small></span></span></button>`).join('')}</div>`;
    detail(`0 / ${C.memory.length}`);
    for(const card of app.querySelectorAll('.memory-card'))listen(card,'click',()=>{
      if(!isPlaying())return;const result=m.pick(Number(card.dataset.index));if(result.type==='ignored')return;
      card.classList.add('flipped');card.setAttribute('aria-pressed','true');card.setAttribute('aria-label',m.deck[Number(card.dataset.index)].name);
      score(m.points);detail(`${m.pairs} / ${C.memory.length}`);
      if(result.type==='match'||result.type==='complete'){
        for(const i of result.indexes){const el=$(`.memory-card[data-index="${i}"]`);el.classList.add('matched');el.disabled=true;}
        feedback(result.card.message);
        if(result.type==='complete')later(()=>finish(true),850);
      }else if(result.type==='mismatch'){
        feedback('Recuerda sus posiciones. Inténtalo otra vez.',false);
        later(()=>{
          // If paused, keep both faces visible until the participant resumes.
          const resolve=()=>{if(round.status==='paused'){later(resolve,100);return;}if(!isPlaying())return;for(const i of m.resolveMismatch()){const el=$(`.memory-card[data-index="${i}"]`);el.classList.remove('flipped');el.setAttribute('aria-pressed','false');el.setAttribute('aria-label',`Carta ${i+1}, boca abajo`);}};resolve();
        },850);
      }
    });
  }
  function trivia(){
    round.questions=E.shuffle(C.questions).slice(0,5).map(q=>({...q,answers:E.shuffle(q.answers.map((text,i)=>({text,correct:i===q.correct})))}));
    round.questionIndex=0;detail('0 / 5');renderQuestion();
  }
  function renderQuestion(){
    const q=round.questions[round.questionIndex],n=round.questionIndex,total=round.questions.length;
    $('#game-board').innerHTML=`<div class="trivia-board"><div class="question-top"><span>PREGUNTA ${n+1} DE ${total}</span><span class="question-dots">${round.questions.map((_,i)=>`<i class="${i<n?'done':i===n?'current':''}"></i>`).join('')}</span></div><h2 class="question-copy">${safe(q.question)}</h2><div class="answers">${q.answers.map((a,i)=>`<button class="answer" data-answer="${i}"><span class="letter">${'ABC'[i]}</span><span>${safe(a.text)}</span><span class="answer-mark"></span></button>`).join('')}</div><div class="question-feedback"><span id="question-explanation">Toca una respuesta para continuar.</span><button class="primary hidden" id="next-question">${n===total-1?'Ver resultado':'Siguiente'}</button></div></div>`;
    let answered=false;
    for(const b of app.querySelectorAll('.answer'))listen(b,'click',()=>{
      if(answered||!isPlaying())return;answered=true;const choice=q.answers[Number(b.dataset.answer)];
      for(const a of app.querySelectorAll('.answer')){a.disabled=true;if(q.answers[Number(a.dataset.answer)].correct){a.classList.add('correct');a.querySelector('.answer-mark').textContent='✓';}}
      if(choice.correct){round.hits++;score(round.score+100);feedback('¡Respuesta correcta!');}else{b.classList.add('wrong');b.querySelector('.answer-mark').textContent='×';feedback('La respuesta correcta quedó marcada.',false);}
      detail(`${round.hits} / 5`);$('#question-explanation').textContent=q.explanation;$('#next-question').classList.remove('hidden');
    });
    listen($('#next-question'),'click',()=>{if(!isPlaying())return;round.questionIndex++;if(round.questionIndex>=total)finish(true);else renderQuestion();});
  }
  function reaction(){
    $('#game-board').innerHTML=`<div class="reaction-grid">${Array.from({length:9},(_,i)=>`<button class="reaction-pad" data-pad="${i}" aria-label="Objetivo ${i+1}" aria-pressed="false"></button>`).join('')}</div>`;
    round.activePad=-1;
    function next(){if(!isPlaying()){if(round.status==='paused')later(next,100);return;}let i;do{i=Math.floor(Math.random()*9);}while(i===round.activePad);round.activePad=i;for(const b of app.querySelectorAll('.reaction-pad')){const active=Number(b.dataset.pad)===i;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));}round.padChanged=round.clock.elapsed;}
    next();
    const cycle=()=>{if(isPlaying()&&round.clock.elapsed-round.padChanged>.95)next();if(round.status!=='finished')later(cycle,80);};cycle();
    for(const b of app.querySelectorAll('.reaction-pad'))listen(b,'click',()=>{
      if(!isPlaying())return;
      if(Number(b.dataset.pad)===round.activePad){round.hits++;score(round.score+100);detail(round.hits);feedback('¡A tiempo!');b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');next();}
      else{round.mistakes++;score(round.score-10);feedback('Busca el objetivo iluminado.',false);b.classList.remove('missed');void b.offsetWidth;b.classList.add('missed');}
    });
  }
  function puzzle(){
    const art=A.uri(A.picture());round.placed=new Set();round.selected=null;
    const position=i=>`${(i%3)*50}% ${Math.floor(i/3)*50}%`;
    $('#game-board').innerHTML=`<div class="puzzle-layout"><div class="puzzle-target"><div class="puzzle-ghost"></div><div class="puzzle-slots">${Array.from({length:9},(_,i)=>`<button class="puzzle-slot" data-slot="${i}" aria-label="Casilla ${i+1}"></button>`).join('')}</div></div><div class="puzzle-tray-wrap"><h3>Completa la imagen</h3><div class="puzzle-tray">${E.shuffle(Array.from({length:9},(_,i)=>i)).map(i=>`<button class="puzzle-piece" data-piece="${i}" aria-label="Pieza ${i+1}" style="background-image:url('${art}');background-position:${position(i)}"></button>`).join('')}</div><p class="puzzle-help">Arrastra una pieza a su lugar.<br>También puedes seleccionarla y tocar una casilla.</p></div></div>`;
    $('.puzzle-ghost').style.backgroundImage=`url('${art}')`;detail('0 / 9');
    let drag=null,suppressClickUntil=0;
    function unselect(){for(const el of app.querySelectorAll('.puzzle-piece'))el.classList.remove('selected');round.selected=null;}
    function place(i,slot){
      if(!isPlaying()||round.placed.has(i)||!slot)return;
      if(Number(slot.dataset.slot)===i){
        round.placed.add(i);slot.classList.add('placed');slot.style.backgroundImage=`url('${art}')`;slot.style.backgroundPosition=position(i);slot.setAttribute('aria-label',`Pieza ${i+1} colocada`);slot.disabled=true;
        const piece=$(`.puzzle-piece[data-piece="${i}"]`);piece.classList.add('used');piece.disabled=true;
        score(round.score+100);detail(`${round.placed.size} / 9`);feedback('¡Esa pieza conecta!');unselect();
        if(round.placed.size===9)later(()=>finish(true),650);
      }else{round.mistakes++;score(round.score-5);feedback('Prueba otra posición.',false);}
    }
    for(const piece of app.querySelectorAll('.puzzle-piece')){
      listen(piece,'pointerdown',e=>{
        if(!isPlaying()||piece.disabled)return;e.preventDefault();unselect();round.selected=Number(piece.dataset.piece);piece.classList.add('selected');
        const rect=piece.getBoundingClientRect();const ghost=document.createElement('div');ghost.className='drag-ghost';ghost.style.width=rect.width+'px';ghost.style.height=rect.height+'px';ghost.style.backgroundImage=piece.style.backgroundImage;ghost.style.backgroundPosition=piece.style.backgroundPosition;
        ghost.style.left=e.clientX-rect.width/2+'px';ghost.style.top=e.clientY-rect.height/2+'px';document.body.append(ghost);piece.classList.add('dragging');piece.setPointerCapture(e.pointerId);
        drag={piece,ghost,index:round.selected,width:rect.width,height:rect.height,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,moved:false};
      });
      listen(piece,'click',e=>{if(!isPlaying()||performance.now()<suppressClickUntil)return;unselect();round.selected=Number(piece.dataset.piece);piece.classList.add('selected');announce(`Pieza ${round.selected+1} seleccionada. Elige una casilla.`);});
    }
    listen(document,'pointermove',e=>{
      if(!drag||e.pointerId!==drag.pointer)return;e.preventDefault();drag.moved ||= Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>5;
      drag.ghost.style.left=e.clientX-drag.width/2+'px';drag.ghost.style.top=e.clientY-drag.height/2+'px';
      for(const slot of app.querySelectorAll('.puzzle-slot'))slot.classList.remove('ready');
      document.elementFromPoint(e.clientX,e.clientY)?.closest('.puzzle-slot:not(:disabled)')?.classList.add('ready');
    },{passive:false});
    function release(e,cancelled=false){
      if(!drag||e.pointerId!==drag.pointer)return;const d=drag;drag=null;d.piece.classList.remove('dragging');d.ghost.remove();suppressClickUntil=performance.now()+180;
      for(const s of app.querySelectorAll('.puzzle-slot'))s.classList.remove('ready');
      if(!cancelled&&d.moved)place(d.index,document.elementFromPoint(e.clientX,e.clientY)?.closest('.puzzle-slot'));
    }
    listen(document,'pointerup',e=>release(e));listen(document,'pointercancel',e=>release(e,true));
    for(const slot of app.querySelectorAll('.puzzle-slot'))listen(slot,'click',()=>{if(round.selected!==null)place(round.selected,slot);});
  }
  function targets(){
    $('#game-board').innerHTML='<div class="target-field" aria-label="Zona de blancos"></div>';
    const field=$('.target-field'),centers=[[18,25],[49,19],[79,31],[29,75],[72,72]];
    function move(b,index){const [x,y]=centers[index];b.style.left=x+(Math.random()-.5)*10+'%';b.style.top=y+(Math.random()-.5)*13+'%';}
    for(let i=0;i<5;i++){
      const b=document.createElement('button');b.className='bullseye';b.dataset.target=i;b.setAttribute('aria-label',`Blanco ${i+1}`);move(b,i);field.append(b);
      listen(b,'click',e=>{
        if(!isPlaying())return;const r=b.getBoundingClientRect();const d=e.type==='click'&&e.detail===0?0:Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)/(r.width/2);
        if(d>1)return;const points=d<.2?100:d<.6?75:50;round.hits++;score(round.score+points);detail(round.hits);feedback(points===100?'¡Justo en el centro!':'¡Blanco alcanzado!');
        const arena=$('.arena').getBoundingClientRect();floatScore(r.left+r.width/2-arena.left,r.top+r.height/2-arena.top,'+'+points);move(b,i);
      });
    }
  }
  function fruits(){
    $('#game-board').style.padding='0';
    $('#game-board').innerHTML='<div class="fruit-wrap"><div class="fruit-watermark">DESLIZA.<br>Y SUMA.<small>PARALEL VR</small></div><canvas class="fruit-canvas" tabindex="0" aria-label="Desliza sobre las frutas para cortarlas. Con teclado, la barra espaciadora corta la fruta más próxima al centro."></canvas></div>';
    const canvas=$('.fruit-canvas'),ctx=canvas.getContext('2d'),wrap=$('.fruit-wrap');
    const names=['orange','apple','strawberry','lime','watermelon'],images={};
    for(const n of names){const img=new Image();img.src=A.uri(A.fruit(n));images[n]=img;}
    let w=1,h=1,previous=performance.now(),spawnElapsed=0,pointer=null,trail=[],particles=[];
    round.fruits=[];round.fruitSerial=0;
    function resize(){const r=wrap.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
    resize();listen(window,'resize',resize);
    function spawn(count=2){
      for(let i=0;i<count;i++){
        const radius=Math.max(30,Math.min(72,Math.min(w,h)*.085));
        round.fruits.push({id:++round.fruitSerial,name:names[(round.fruitSerial-1)%names.length],x:w*(.18+Math.random()*.64),y:h+radius,r:radius,vx:(Math.random()-.5)*w*.17,vy:-Math.sqrt(2*h*1.5*h*.68)*(1+Math.random()*.12),angle:(Math.random()-.5)*.7,spin:(Math.random()-.5)*.9,cut:false,life:0});
      }
    }
    function cut(f){
      if(f.cut)return;f.cut=true;f.life=0;round.hits++;score(round.score+50);detail(round.hits);feedback(round.hits%3===0?'¡Sigue el trazo!':'¡Buen corte!');
      for(let j=0;j<6;j++)particles.push({x:f.x,y:f.y,vx:(Math.random()-.5)*230,vy:-100-Math.random()*100,life:0,color:f.name==='strawberry'||f.name==='watermelon'?'#ff6389':f.name==='apple'||f.name==='lime'?'#bcf17e':'#ffac55'});
    }
    function point(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
    listen(canvas,'pointerdown',e=>{if(!isPlaying())return;e.preventDefault();canvas.setPointerCapture(e.pointerId);pointer={...point(e),id:e.pointerId};trail=[{...pointer,life:0}];});
    listen(canvas,'pointermove',e=>{
      if(!pointer||!isPlaying()||e.pointerId!==pointer.id)return;e.preventDefault();const p=point(e);
      if(Math.hypot(p.x-pointer.x,p.y-pointer.y)>=4){for(const f of round.fruits)if(!f.cut&&E.segmentHitsCircle(pointer,p,f,f.r*.83))cut(f);trail.push({...p,life:0});pointer={...p,id:e.pointerId};}
    },{passive:false});
    const stop=e=>{if(pointer?.id===e.pointerId)pointer=null;};listen(canvas,'pointerup',stop);listen(canvas,'pointercancel',stop);
    listen(canvas,'keydown',e=>{if(e.code!=='Space'||!isPlaying())return;e.preventDefault();const candidates=round.fruits.filter(f=>!f.cut&&f.y<h-f.r&&f.y>f.r);candidates.sort((a,b)=>Math.hypot(a.x-w/2,a.y-h/2)-Math.hypot(b.x-w/2,b.y-h/2));if(candidates[0])cut(candidates[0]);});
    function drawFruit(f){
      ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.angle);
      const img=images[f.name];
      function sprite(){if(img.complete&&img.naturalWidth){ctx.drawImage(img,-f.r,-f.r,f.r*2,f.r*2);}else{ctx.fillStyle='#ffac55';ctx.beginPath();ctx.arc(0,0,f.r*.8,0,Math.PI*2);ctx.fill();}}
      if(f.cut){
        for(const side of [-1,1]){ctx.save();ctx.translate(side*f.life*105,f.life*f.life*160);ctx.rotate(side*f.life*.9);ctx.beginPath();ctx.rect(-f.r,side<0?-f.r:0,f.r*2,f.r);ctx.clip();sprite();ctx.restore();}
      }else{sprite();}
      ctx.restore();
    }
    spawn(3);
    function frame(now){
      const dt=Math.min((now-previous)/1000,.035);previous=now;
      if(isPlaying()){
        spawnElapsed+=dt;if(spawnElapsed>.85){spawnElapsed=0;spawn(2);}
        for(const f of round.fruits){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=h*1.5*dt;f.angle+=f.spin*dt;if(f.cut)f.life+=dt;}
        round.fruits=round.fruits.filter(f=>f.cut?f.life<.9:f.y<h+f.r*3||f.vy<0);
        for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=450*dt;p.life+=dt;}particles=particles.filter(p=>p.life<.7);
        for(const p of trail)p.life+=dt;trail=trail.filter(p=>p.life<.22);
      }
      ctx.clearRect(0,0,w,h);for(const f of round.fruits)drawFruit(f);
      for(const p of particles){ctx.fillStyle=p.color;ctx.globalAlpha=Math.max(0,1-p.life/.7);ctx.beginPath();ctx.arc(p.x,p.y,3.4,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
      if(trail.length>1){ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#73f4ff';ctx.lineWidth=4;ctx.shadowBlur=14;ctx.shadowColor='#39d9ee';ctx.beginPath();trail.forEach((p,i)=>{if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);});ctx.stroke();ctx.shadowBlur=0;}
      if(round.status!=='finished')animation=requestAnimationFrame(frame);
    }
    animation=requestAnimationFrame(frame);
  }

  function applyCapture(){document.body.classList.toggle('capture-mode',capture);$('#capture-button').setAttribute('aria-pressed',String(capture));const url=new URL(location.href);if(capture)url.searchParams.set('capture','1');else url.searchParams.delete('capture');history.replaceState(null,'',url);}
  // A compatibility click can target the new screen after a touch removes its overlay.
  document.addEventListener('click',e=>{if(e.detail!==0&&performance.now()-lastTouchCommit<650){e.preventDefault();e.stopImmediatePropagation();}},true);
  bindTap($('#brand-home'),()=>nav(''));
  bindTap($('#sound-button'),()=>{soundOn=!soundOn;$('#sound-button').textContent=soundOn?'Sonido activado':'Sonido apagado';$('#sound-button').setAttribute('aria-pressed',String(soundOn));if(soundOn)beep();});
  bindTap($('#capture-button'),()=>{capture=!capture;applyCapture();});
  bindTap($('#fullscreen-button'),async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{announce('Usa F11 para pantalla completa.');}});
  window.addEventListener('hashchange',()=>{
    const id=location.hash.slice(1);
    // A delayed navigation event must not replace a round that already opened on that route.
    if((current?.id??'')!==id)open(id);
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav('');}if(e.key.toLowerCase()==='r'&&current){start();}if(e.key.toLowerCase()==='p'&&round){pause();}if(e.key.toLowerCase()==='c'){capture=!capture;applyCapture();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&isPlaying())pause();});
  const touchPointer=document.createElement('div');touchPointer.className='touch-pointer';document.body.append(touchPointer);
  document.addEventListener('pointerdown',e=>{touchPointer.style.left=e.clientX+'px';touchPointer.style.top=e.clientY+'px';touchPointer.classList.add('show');});
  document.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch'){touchPointer.style.left=e.clientX+'px';touchPointer.style.top=e.clientY+'px';}});
  document.addEventListener('pointerup',()=>setTimeout(()=>touchPointer.classList.remove('show'),160));document.addEventListener('pointercancel',()=>touchPointer.classList.remove('show'));
  // Read-only diagnostics for verification and recording; gameplay still uses real input events.
  window.ParalelShowcase={getState:()=>({game:current?.id??null,status:round?.status??'menu',score:round?.score??0,hits:round?.hits??0,remaining:round?.clock?.remaining??null,paused:round?.status==='paused',placed:round?.placed?.size??null,fruits:round?.fruits?.filter(f=>!f.cut).map(({x,y,r,id})=>({x,y,r,id}))??[]})};
  applyCapture();open(location.hash.slice(1));
})();


