(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NYCCourier=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const X=[170,500,830,1160,1490,1820,2150],Y=[150,450,750,1050,1350],W=2320,H=1500,ROAD=112,WALK=82,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),hypot=Math.hypot;
const DIFFICULTIES={relax:{name:'Passeig',time:230,taxi:.78,damage:.7},normal:{name:'Missatger',time:180,taxi:1,damage:1},expert:{name:'Hora punta',time:145,taxi:1.26,damage:1.2}};
const STOPS=[
 {name:'West Side · Magatzem',x:170+67,y:450-66},
 {name:'Broadway · Estudi',x:500-67,y:750+66},
 {name:'Chelsea · Llibreria',x:500+67,y:750-66},
 {name:'Midtown · Hotel',x:830+67,y:450-66},
 {name:'Union Square · Cafè',x:830-67,y:450+66},
 {name:'Park Avenue · Taller',x:1160+67,y:750+66},
 {name:'Central Park · Floristeria',x:1490-67,y:750-66},
 {name:'East Side · Galeria',x:1820-67,y:450+66},
 {name:'Times Square · Quiosc',x:1820+67,y:450-66},
 {name:'Downtown · Oficina',x:1490-67,y:1050+66},
 {name:'SoHo · Fotografia',x:1490+67,y:1050-66},
 {name:'Hudson · Cafeteria',x:500+67,y:1050+66}
];
const JOBS=[[0,1],[2,3],[4,5],[6,7],[8,9],[10,11]];
const PARKS=[[2,1],[2,2],[4,0]];
function random(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function valid(x,y){return x>=20&&x<=W-20&&y>=20&&y<=H-20&&(X.some(a=>Math.abs(x-a)<=WALK)||Y.some(a=>Math.abs(y-a)<=WALK)||PARKS.some(([i,j])=>x>X[i]+56&&x<X[i+1]-56&&y>Y[j]+56&&y<Y[j+1]-56))}
function signal(t){const p=((t%16)+16)%16;return {horizontal:p<7,vertical:p>=8&&p<15,yellow:p>=7&&p<8||p>=15}}
function create(seed=1,difficulty='normal'){
 difficulty=Object.hasOwn(DIFFICULTIES,difficulty)?difficulty:'normal';const cfg=DIFFICULTIES[difficulty],rng=random(seed),cars=[],people=[];
 for(const y of Y){for(const dir of [-1,1])for(let n=0;n<6;n++)cars.push({id:'c'+cars.length,axis:'x',dir,x:(n*395+rng()*85+(dir===1?80:0))%W,y:y+dir*27,speed:45,base:(76+rng()*36)*cfg.taxi,kind:'taxi'})}
 for(const x of X){for(const dir of [-1,1])for(let n=0;n<4;n++)cars.push({id:'c'+cars.length,axis:'y',dir,x:x-dir*27,y:(n*390+rng()*75+(dir===1?65:0))%H,speed:45,base:(74+rng()*26)*cfg.taxi,kind:'taxi'})}
 // Sidewalk walkers and crossing pedestrians wait for their own signal.
 for(let i=0;i<X.length;i++)for(let j=0;j<Y.length;j++){
  const axis=(i+j)%2?'x':'y',dir=(i*j)%2?-1:1,center=axis==='x'?X[i]:Y[j],fixed=axis==='x'?Y[j]-66:X[i]+66;
  const start=center-dir*76;people.push({axis,dir,center,fixed,pos:start,wait:rng()*4,pace:32+rng()*17,cross:true,x:axis==='x'?start:fixed,y:axis==='x'?fixed:start,color:Math.floor(rng()*6)});
 }
 for(let i=0;i<X.length-1;i++)for(let j=0;j<Y.length;j++){const min=X[i]+78,max=X[i+1]-78,pos=min+rng()*(max-min);people.push({axis:'x',dir:rng()<.5?1:-1,min,max,pos,fixed:Y[j]+68,pace:22+rng()*13,cross:false,x:pos,y:Y[j]+68,color:Math.floor(rng()*6)})}
 return {seed,difficulty,phase:'ready',player:{x:170,y:450-66,vx:0,vy:0,angle:0,integrity:100,invulnerable:0},cars,people,time:0,timeLeft:cfg.time,job:0,carrying:false,delivered:0,score:0,collisions:0,cleanJobs:0,jobHits:0,pickedAt:0,events:[],notice:'',noticeTime:0,boost:100,distance:0,reason:'',lastSpeed:0,completed:[]}
}
function start(s){if(s.phase==='ready'){s.phase='running';return true}return false}
function pause(s){if(s.phase==='running'){s.phase='paused';return true}if(s.phase==='paused'){s.phase='running';return true}return false}
function target(s){if(s.job>=JOBS.length)return null;return STOPS[JOBS[s.job][s.carrying?1:0]]}
function distance(s){const t=target(s);return t?hypot(s.player.x-t.x,s.player.y-t.y):0}
function say(s,type,label){s.events.push({type,label,x:s.player.x,y:s.player.y});s.notice=label;s.noticeTime=2.6;if(s.events.length>50)s.events.shift()}
function finish(s,reason){s.phase='result';s.reason=reason;s.player.vx=s.player.vy=0;return true}
function interact(s){if(s.phase!=='running'||distance(s)>58||hypot(s.player.vx,s.player.vy)>100)return false;const t=target(s);if(!t)return false;s.player.vx*=.35;s.player.vy*=.35;
 if(!s.carrying){s.carrying=true;s.pickedAt=s.time;s.jobHits=0;say(s,'pickup','Paquet recollit! Segueix la fletxa.');return true}
 const seconds=Math.max(0,s.time-s.pickedAt),tip=Math.max(0,Math.round(140-seconds*3-s.jobHits*25));s.score+=100+tip;s.delivered++;if(!s.jobHits)s.cleanJobs++;s.completed.push({name:t.name,tip,seconds:Math.round(seconds),clean:s.jobHits===0});s.job++;s.carrying=false;say(s,'delivery','Lliurat! +'+(100+tip)+' punts');if(s.delivered===JOBS.length)finish(s,'Torn completat!');return true
}
function updateTraffic(s,dt){
 const lights=signal(s.time);
 for(const c of s.cars){const pos=c.axis==='x'?c.x:c.y,other=c.axis==='x'?c.y:c.x,limit=c.axis==='x'?W:H,crosses=c.axis==='x'?X:Y,green=c.axis==='x'?lights.horizontal:lights.vertical;
  let desired=c.base;for(const cross of crosses){const d=(cross-pos)*c.dir;if(!green&&d>55&&d<155)desired=Math.min(desired,Math.max(0,(d-65)*1.8))}
  for(const a of s.cars){if(a===c||a.axis!==c.axis||a.dir!==c.dir)continue;const op=c.axis==='x'?a.x:a.y,oo=c.axis==='x'?a.y:a.x;if(Math.abs(oo-other)>4)continue;let d=(op-pos)*c.dir;if(d<0)d+=limit+100;if(d>0&&d<88)desired=Math.min(desired,Math.max(0,(d-53)*2.1))}
  c.speed+=(desired-c.speed)*Math.min(1,dt*4);let next=pos+c.dir*c.speed*dt;if(next>limit+50)next=-50;if(next< -50)next=limit+50;if(c.axis==='x')c.x=next;else c.y=next
 }
 for(const p of s.people){if(p.cross){const from=p.center-p.dir*76,to=p.center+p.dir*76;
  if(Math.abs(p.pos-from)<1){p.wait=Math.max(0,p.wait-dt);const walk=p.axis==='x'?lights.horizontal:lights.vertical;if(walk&&p.wait===0)p.pos+=p.dir*p.pace*dt}
  else {p.pos+=p.dir*p.pace*dt;if((p.pos-to)*p.dir>=0){p.pos=to;p.dir*=-1;p.wait=1.5}}
 }else{p.pos+=p.dir*p.pace*dt;if(p.pos>p.max||p.pos<p.min){p.pos=clamp(p.pos,p.min,p.max);p.dir*=-1}}
 if(p.axis==='x'){p.x=p.pos;p.y=p.fixed}else{p.y=p.pos;p.x=p.fixed}
 }
}
function hit(s,type){if(s.player.invulnerable>0||s.phase!=='running')return false;const p=s.player,dmg=type==='taxi'?24:14;p.integrity=Math.max(0,p.integrity-dmg*DIFFICULTIES[s.difficulty].damage);p.invulnerable=1.35;p.vx*=.18;p.vy*=.18;s.collisions++;if(s.carrying)s.jobHits++;s.score=Math.max(0,s.score-(type==='taxi'?35:20));say(s,'collision',type==='taxi'?'Compte amb els taxis!':'Cedeix el pas als vianants!');if(p.integrity<=0)finish(s,'La bicicleta necessita un taller');return true}
function collisions(s){const p=s.player;for(const c of s.cars){const dx=Math.abs(p.x-c.x),dy=Math.abs(p.y-c.y);if(c.axis==='x'?dx<31&&dy<16:dx<16&&dy<31){if(hit(s,'taxi'))return}}
 for(const w of s.people)if(hypot(p.x-w.x,p.y-w.y)<15){if(hit(s,'pedestrian'))return}
}
function step(s,input={},dt=1/60){
 dt=clamp(Number(dt)||0,0,.033);if(s.phase!=='running'||dt<=0)return;s.time+=dt;s.timeLeft=Math.max(0,DIFFICULTIES[s.difficulty].time-s.time);s.noticeTime=Math.max(0,s.noticeTime-dt);const p=s.player;p.invulnerable=Math.max(0,p.invulnerable-dt);
 const dx=Number(!!input.right)-Number(!!input.left),dy=Number(!!input.down)-Number(!!input.up),mag=hypot(dx,dy),turbo=input.turbo&&!input.brake&&mag&&s.boost>0;let speed=turbo?310:225;if(input.brake)speed=65;
 s.boost=clamp(s.boost+dt*(turbo?-39:17),0,100);let tx=mag?dx/mag*speed:0,ty=mag?dy/mag*speed:0,accel=input.brake?13:mag?7:4;
 p.vx+=(tx-p.vx)*Math.min(1,dt*accel);p.vy+=(ty-p.vy)*Math.min(1,dt*accel);const ox=p.x,oy=p.y,nx=clamp(p.x+p.vx*dt,20,W-20),ny=clamp(p.y+p.vy*dt,20,H-20);
 if(valid(nx,p.y))p.x=nx;else p.vx=0;if(valid(p.x,ny))p.y=ny;else p.vy=0;
 const v=hypot(p.vx,p.vy);if(v>5)p.angle=Math.atan2(p.vy,p.vx);s.distance+=hypot(p.x-ox,p.y-oy);s.lastSpeed=v;updateTraffic(s,dt);collisions(s);
 if(s.phase==='running'&&input.interact)interact(s);if(s.phase==='running'&&s.timeLeft<=0)finish(s,'Temps esgotat')
}
function grade(s){if(s.delivered===JOBS.length&&s.collisions===0)return 'Or';if(s.delivered===JOBS.length)return 'Plata';if(s.delivered>=3)return 'Bronze';return '—'}
return {X,Y,W,H,ROAD,WALK,STOPS,JOBS,PARKS,DIFFICULTIES,valid,signal,create,start,pause,target,distance,interact,step,hit,grade}
});
