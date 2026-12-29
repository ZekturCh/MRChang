/* Memoria: conserva el barajado, bloqueo, pares y puntuación de la base Orica.
   Se separó de su interfaz para reutilizarlo con el contenido genérico de ParalelVR. */
(function(root){
  'use strict';
  function shuffle(input,random=Math.random){
    const arr=[...input];
    for(let i=arr.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}
    return arr;
  }
  class MemoryRound{
    constructor(cards,random=Math.random){
      this.deck=shuffle(cards.flatMap((c,i)=>[{...c,uid:`${c.id}-a`,pair:`pair-${i}`},{...c,uid:`${c.id}-b`,pair:`pair-${i}`}]),random);
      this.first=null;this.second=null;this.locked=false;this.moves=0;this.pairs=0;this.points=0;this.matched=new Set();
    }
    pick(index){
      if(this.locked||index===this.first||this.matched.has(index)||!this.deck[index])return{type:'ignored'};
      if(this.first===null){this.first=index;return{type:'first',card:this.deck[index]};}
      this.second=index;this.locked=true;this.moves++;
      const indexes=[this.first,this.second];
      if(this.deck[this.first].pair===this.deck[this.second].pair){
        this.points+=200;this.pairs++;indexes.forEach(i=>this.matched.add(i));
        const card=this.deck[this.first];this.first=null;this.second=null;this.locked=false;
        return{type:this.pairs===this.deck.length/2?'complete':'match',indexes,card};
      }
      this.points=Math.max(0,this.points-10);return{type:'mismatch',indexes};
    }
    resolveMismatch(){const indexes=[this.first,this.second];this.first=null;this.second=null;this.locked=false;return indexes;}
  }
  class RoundClock{
    constructor(seconds,now=()=>performance.now()){this.duration=seconds;this.now=now;this.started=this.now();this.pausedAt=null;this.pausedMs=0;}
    pause(){if(this.pausedAt===null)this.pausedAt=this.now();}
    resume(){if(this.pausedAt!==null){this.pausedMs+=this.now()-this.pausedAt;this.pausedAt=null;}}
    get elapsed(){return Math.max(0,((this.pausedAt??this.now())-this.started-this.pausedMs)/1000);}
    get remaining(){return Math.max(0,this.duration-this.elapsed);}
    get expired(){return this.remaining<=0;}
  }
  function segmentHitsCircle(a,b,c,r){
    const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
    const t=len===0?0:Math.max(0,Math.min(1,((c.x-a.x)*dx+(c.y-a.y)*dy)/len));
    return Math.hypot(a.x+t*dx-c.x,a.y+t*dy-c.y)<=r;
  }
  const api={shuffle,MemoryRound,RoundClock,segmentHitsCircle};
  root.ParalelEngines=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
