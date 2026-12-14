/* Pedal Estel·lar — original BiciPark adventure. Deterministic arcade simulation. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PedalEstellar=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=960,H=540,MAX_LIVES=3,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const LEVELS=[
 {name:'Bosc de les guspires',length:2350,base:431,amp:19,gaps:[[735,885],[1540,1705]],crystals:[300,620,1130,1450,2035],rings:[810,1615,1930],hurdles:[500,1260,1860],drones:[1000,1770],checkpoint:1170,accent:'#8ef9ba',subtitle:'Troba els primers fragments del senyal.'},
 {name:'Canals de la ciutat',length:2600,base:418,amp:13,gaps:[[585,755],[1390,1575],[2090,2240]],crystals:[280,510,1080,1800,2430],rings:[665,1475,2160],hurdles:[410,940,1910],drones:[1170,1700,2350],checkpoint:1210,accent:'#75d9ff',subtitle:'Travessa els canals i evita els drons de manteniment.'},
 {name:'Illes de l’aurora',length:2850,base:401,amp:23,gaps:[[480,680],[1060,1255],[1735,1945],[2330,2520]],crystals:[260,820,1425,2160,2695],rings:[580,1150,1840,2420],hurdles:[350,1580,2240],drones:[900,1510,2170],checkpoint:1450,accent:'#d9a7ff',subtitle:'Segueix l’aurora fins al portal de llum.'}
];
const floorY=(level,x)=>level.base+Math.sin(x/193)*level.amp+Math.sin(x/61)*level.amp*.25;
function ground(level,x){return level.gaps.some(([a,b])=>x>a&&x<b)?null:floorY(level,x)}
function add(s,type,text=''){s.events.push({type,text});if(s.events.length>30)s.events.shift();if(text){s.notice=text;s.noticeTime=2.2}}
function levelState(s,index){
 const l=LEVELS[index];s.level=index;s.objects=[];s.elapsedLevel=0;s.fragments=0;s.checkpoint=106;s.checkpointLit=false;s.energy=100;s.gateDelay=0;s.finishDelay=0;
 const spot=(type,x,y,extra={})=>s.objects.push({type,x,y,taken:false,...extra});
 l.crystals.forEach((x,i)=>spot('crystal',x,floorY(l,x)-(i===1||i===3?112:43)));
 l.rings.forEach((x,i)=>spot('ring',x,270-(i%2)*45));
 l.hurdles.forEach((x,i)=>spot('hurdle',x,floorY(l,x)-17,{variant:i%2}));
 l.drones.forEach((x,i)=>spot('drone',x,270+i%2*65,{phase:i*1.7}));
 for(const x of [165,l.checkpoint+75,l.length-300])spot('charge',x,floorY(l,x)-36);
 s.p={x:106,y:floorY(l,106),vx:0,vy:0,grounded:true,flying:false,angle:0};s.inv=.75;s.upLatch=false;s.airTime=0;
 add(s,'level',l.name+' · '+l.subtitle);
}
function create(profile={}){const s={profile,status:'play',score:0,lives:MAX_LIVES,totalFragments:0,rings:0,t:0,events:[],notice:'',noticeTime:0};levelState(s,0);return s}
function respawn(s){const l=LEVELS[s.level];s.p.x=s.checkpoint;s.p.y=floorY(l,s.checkpoint);s.p.vx=0;s.p.vy=0;s.p.grounded=true;s.p.flying=false;s.energy=Math.max(65,s.energy);s.inv=2;s.airTime=0}
function hurt(s,msg,fall=false){if(s.status!=='play'||(!fall&&s.inv>0))return false;s.lives--;s.inv=1.6;add(s,'hit',msg+' · −1 vida');if(s.lives<=0){s.status='over';s.lives=0;s.p.flying=false;add(s,'end','El viatge s’ha aturat. Torna-ho a provar!')}else if(fall)respawn(s);else{s.p.vx*=.35;s.p.vy=-180;s.p.grounded=false;s.p.flying=false}return true}
function dronePos(o,t){return {x:o.x+Math.sin(t*1.2+o.phase)*60,y:o.y+Math.cos(t*1.8+o.phase)*35}}
function step(s,i={},dt=1/60){
 if(s.status!=='play'||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);s.t+=dt;s.elapsedLevel+=dt;s.inv=Math.max(0,s.inv-dt);s.noticeTime=Math.max(0,s.noticeTime-dt);s.gateDelay=Math.max(0,s.gateDelay-dt);
 const p=s.p,l=LEVELS[s.level],dir=Number(!!i.right)-Number(!!i.left),oldY=p.y,wasGround=p.grounded;
 p.vx=dir?clamp(p.vx+dir*550*dt,-225-(Number(s.profile?.speed)||0)*15,310+(Number(s.profile?.speed)||0)*30):p.vx*Math.pow(.055,dt);
 if(Math.abs(p.vx)<1)p.vx=0;
 p.x=clamp(p.x+p.vx*dt,35,l.length-28);
 const g=ground(l,p.x);
 if(i.up&&!s.upLatch&&p.grounded){p.vy=-420;p.grounded=false;add(s,'jump')}
 s.upLatch=!!i.up;
 if(g===null&&p.grounded){p.grounded=false;p.vy=0}
 const lift=!!i.fly&&s.energy>0&&!i.down;
 if(lift){if(p.grounded){p.grounded=false;p.vy=-235;add(s,'lift')}p.flying=true;s.energy=Math.max(0,s.energy-dt*((i.up?29:22)-Math.min(2,Math.max(0,Number(s.profile?.flight)||0))*5));p.vy=clamp(p.vy-(i.up?1125:950)*dt+750*dt,-250,340)}
 else {p.flying=false;if(p.grounded)s.energy=Math.min(100,s.energy+dt*21);else p.vy=clamp(p.vy+(i.down?1330:790)*dt,-460,650)}
 if(!p.grounded){p.y+=p.vy*dt;s.airTime+=dt;if(p.y<81){p.y=81;p.vy=Math.max(0,p.vy)}
  if(g!==null&&p.y>=g&&p.vy>=0&&oldY<=g+28){p.y=g;p.vy=0;p.grounded=true;if(s.airTime>1.6&&!wasGround){s.score+=Math.min(80,Math.floor(s.airTime*16));add(s,'land','Aterratge suau!')}s.airTime=0}
 }else if(g!==null){p.y=g;p.vy=0}
 if(p.y>H+55){hurt(s,'Has caigut!',true);return}
 p.angle=p.grounded?clamp((floorY(l,p.x+12)-floorY(l,p.x-12))/24,-.25,.25):clamp(p.vy/620,-.35,.35);
 for(const o of s.objects){if(o.taken)continue;const q=o.type==='drone'?dronePos(o,s.t):o;const dx=Math.abs(p.x-q.x),dy=Math.abs(p.y-27-q.y);
  if(o.type==='crystal'&&dx<36&&dy<42){o.taken=true;s.fragments++;s.totalFragments++;s.score+=150;add(s,'collect',s.fragments===3?'Senyal suficient! Arriba al portal.':'Fragment de senyal '+s.fragments+'/5')}
  else if(o.type==='charge'&&dx<31&&dy<39){o.taken=true;s.energy=Math.min(100,s.energy+45);s.score+=25;add(s,'charge','Energia recuperada')}
  else if(o.type==='ring'&&dx<45&&dy<45&&!p.grounded){o.taken=true;s.rings++;s.score+=100;s.energy=Math.min(100,s.energy+30);add(s,'ring','Anell d’aurora! +100')}
  else if(o.type==='hurdle'&&dx<26&&dy<32)hurt(s,'Obstacle');
  else if(o.type==='drone'&&dx<30&&dy<27)hurt(s,'Dron de manteniment');
 }
 if(!s.checkpointLit&&p.x>=l.checkpoint&&p.grounded){s.checkpointLit=true;s.checkpoint=l.checkpoint;s.energy=Math.min(100,s.energy+35);add(s,'checkpoint','Punt de control activat')}
 if(p.x>=l.length-60){if(s.fragments>=3){s.score+=400;add(s,'portal','Senyal reconstruït!');if(s.level===LEVELS.length-1){s.status='win';s.score+=s.lives*200;add(s,'win','Has encès el portal de llum!')}else{const next=s.level+1;s.lives=Math.min(MAX_LIVES,s.lives+1);levelState(s,next)}}else if(!s.gateDelay){add(s,'warning','El portal necessita '+(3-s.fragments)+' fragments més. Torna enrere!');s.gateDelay=2.5}}
}
return {W,H,MAX_LIVES,LEVELS,create,step,ground,floorY,dronePos,clamp};
});
