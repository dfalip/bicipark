/* A free-roaming original nocturnal city: simulation independent of canvas. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./profile.js'):root.PedalProfile);if(typeof module==='object'&&module.exports)module.exports=api;else root.PedalCity=api})(typeof globalThis!=='undefined'?globalThis:this,P=>{
'use strict';
const W=1720,H=1080,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const garage={x:170,y:264,name:'Taller Aurora'},safe={x:510,y:610,name:'Jardí de la llum'},dock={x:1480,y:830,name:'Hangar estel·lar'};
const bridges=[{y:240,h:114},{y:810,h:112}],canal={x:748,w:156};
const buildings=[
 {x:273,y:72,w:157,h:116,tone:0},{x:268,y:342,w:163,h:180,tone:2},{x:269,y:711,w:168,h:230,tone:1},
 {x:575,y:72,w:131,h:116,tone:1},{x:572,y:343,w:136,h:170,tone:0},{x:578,y:704,w:127,h:233,tone:2},
 {x:960,y:70,w:170,h:120,tone:2},{x:1225,y:72,w:168,h:118,tone:1},{x:1515,y:74,w:135,h:116,tone:0},
 {x:960,y:339,w:170,h:176,tone:0},{x:1225,y:347,w:165,h:168,tone:2},{x:1518,y:341,w:130,h:174,tone:1},
 {x:965,y:680,w:165,h:110,tone:1},{x:1225,y:675,w:165,h:114,tone:0},{x:1518,y:684,w:130,h:105,tone:2},
 {x:970,y:930,w:160,h:95,tone:2},{x:1240,y:933,w:145,h:91,tone:1},{x:1530,y:936,w:118,h:90,tone:0}
];
const missions=[
 {x:510,y:126,name:'Antena del districte nord',hint:'Ves cap al nord, per l’avinguda central.',reward:45},
 {x:1190,y:590,name:'Mercat de les estrelles',hint:'Creua el canal i busca el passeig del mercat.',reward:45},
 {x:1480,y:324,name:'Balisa dels terrats',hint:'Continua al nord-est. Volar facilita la fugida.',reward:60}
];
const secret={x:625,y:590,name:'Missatge secret al jardí',reward:75};
const patrols=[{x:170,y:880},{x:1180,y:260},{x:1420,y:590}];
const inside=(x,y,r,pad=0)=>x>r.x-pad&&x<r.x+r.w+pad&&y>r.y-pad&&y<r.y+r.h+pad;
function water(x,y){return x>canal.x-8&&x<canal.x+canal.w+8&&!bridges.some(b=>Math.abs(y-b.y)<b.h/2-9)}
function blocked(x,y,air=false,waterOK=false){return x<24||x>W-24||y<24||y>H-24||(!air&&((!waterOK&&water(x,y))||buildings.some(r=>inside(x,y,r,13))))}
function create(profile){const p=P.normalize(profile);return {p:{x:garage.x,y:garage.y,vx:0,vy:0,angle:0,z:0},profile:p,energy:100,health:100,score:0,mission:0,secret:false,status:'play',alert:0,escape:0,t:0,notice:'Troba les tres balises de Nura. Explora al teu ritme.',noticeTime:4,garageOpen:false,lastSafe:{x:garage.x,y:garage.y},inv:0,vehicles:patrols.map((v,i)=>({...v,home:{...v},angle:0,phase:i*2.7})),events:[],cinema:0}};
function note(s,msg,type='note'){s.notice=msg;s.noticeTime=3.1;s.events.push({type});if(s.events.length>24)s.events.shift()}
function award(s,n){s.profile.credits=Math.min(99999,s.profile.credits+n);s.score+=n*10}
function hit(s,n,msg){if(s.inv>0)return;s.health=Math.max(0,s.health-n);s.inv=2.2;note(s,msg,'hit');if(!s.health){s.p.x=garage.x;s.p.y=garage.y;s.p.z=0;s.p.vx=s.p.vy=0;s.health=45;s.energy=100;s.alert=0;s.escape=0;s.inv=3;note(s,'El taller t’ha rescatat. Repara la bicicleta!','hit')}}
function near(s,point,r=60){return dist(s.p,point)<r&&s.p.z<12}
function interact(s){if(s.status!=='play')return false;if(near(s,garage,78)){s.garageOpen=true;s.p.vx=s.p.vy=0;s.alert=0;s.escape=0;note(s,'Taller: personalitza i millora la bicicleta.');return true}if(s.mission===missions.length&&near(s,dock,85)&&s.alert<5){s.status='arrival';s.cinema=0;s.p.vx=s.p.vy=0;note(s,'Nura ha trobat la seva nau!','win');return true}if(s.mission===missions.length&&near(s,dock,85)){note(s,'Perd els vehicles de seguiment abans d’obrir l’hangar.');return false}note(s,'Apropa’t al taller o a l’hangar.');return false}
function repair(s){if(!s.garageOpen)return false;const cost=s.profile.credits>=15?15:0;s.profile.credits-=cost;s.health=100;s.energy=100;note(s,cost?'Bicicleta reparada · −15 crèdits':'Reparació de cortesia · gratuïta','repair');return true}
function upgrade(s,key){if(!s.garageOpen||!P.upgrade(s.profile,key))return false;s.energy=100;note(s,key==='flight'?'Mòdul de vol millorat!':'Motor auxiliar millorat!','upgrade');return true}
function step(s,i={},dt=1/60){
 if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);if(s.status==='arrival'){s.cinema+=dt;if(s.cinema>6)s.status='win';return}if(s.status!=='play'||s.garageOpen)return;
 s.t+=dt;s.inv=Math.max(0,s.inv-dt);s.noticeTime=Math.max(0,s.noticeTime-dt);
 const p=s.p,flight=!!i.fly&&s.energy>0,boost=!!i.boost&&!flight&&s.energy>1;let dx=Number(!!i.right)-Number(!!i.left),dy=Number(!!i.down)-Number(!!i.up),norm=Math.hypot(dx,dy)||1;dx/=norm;dy/=norm;
 const max=(flight?230:boost?275:185)+s.profile.speed*24;const v=Math.hypot(p.vx,p.vy),accel=flight?6:8;
 p.z=clamp(p.z+(flight?95:-120)*dt,0,85);
 if(flight)s.energy=Math.max(0,s.energy-dt*(22-s.profile.flight*5));else if(boost)s.energy=Math.max(0,s.energy-dt*9);else if(p.z<3)s.energy=Math.min(100,s.energy+dt*19);
 const blend=Math.min(1,dt*accel);p.vx+=(dx*max-p.vx)*blend;p.vy+=(dy*max-p.vy)*blend;
 if(i.brake){p.vx*=Math.pow(.005,dt);p.vy*=Math.pow(.005,dt)}
 const x=p.x+p.vx*dt,y=p.y+p.vy*dt,air=p.z>19;
 if(!blocked(x,p.y,air,p.z>0))p.x=x;else{if(v>110&&!water(x,p.y))hit(s,8,'Topada amb un obstacle.');p.vx=0}
 if(!blocked(p.x,y,air,p.z>0))p.y=y;else{if(v>110&&!water(p.x,y))hit(s,8,'Topada amb un obstacle.');p.vy=0}
 if(!blocked(p.x,p.y,false))s.lastSafe={x:p.x,y:p.y};
 if(p.z<13&&blocked(p.x,p.y,false)){p.x=s.lastSafe.x;p.y=s.lastSafe.y;p.z=0;p.vx=p.vy=0;hit(s,16,'Aterratge difícil! Has tornat a terra ferma.')}
 if(Math.hypot(p.vx,p.vy)>9)p.angle=Math.atan2(p.vy,p.vx);
 const m=missions[s.mission];if(m&&dist(p,m)<44){award(s,m.reward);s.mission++;s.alert=100;s.escape=12;note(s,'Balisa recuperada! Perd els vehicles de seguiment.','collect')}
 if(!s.secret&&dist(p,secret)<34&&p.z<20){s.secret=true;award(s,secret.reward);note(s,'Missió secreta descoberta! +75 crèdits','secret')}
 const sheltered=near(s,safe,100)||near(s,garage,85)||(s.mission===missions.length&&near(s,dock,85));
 let closest=Infinity;for(const car of s.vehicles){
  let target=s.alert>0&&!sheltered?(p.z>35?{x:p.x-p.vx*.12,y:p.y-p.vy*.12}:p):{x:car.home.x+Math.sin(s.t*.2+car.phase)*60,y:car.home.y+Math.cos(s.t*.21+car.phase)*65};
  const a=Math.atan2(target.y-car.y,target.x-car.x),speed=s.alert>0&&!sheltered?118:38,attempt=[a,a+Math.PI/2,a-Math.PI/2,a+Math.PI];let chosen=false;
  for(const angle of attempt){const xx=car.x+Math.cos(angle)*speed*dt,yy=car.y+Math.sin(angle)*speed*dt;if(!blocked(xx,yy,false)){car.x=xx;car.y=yy;car.angle=angle;chosen=true;break}}
  if(!chosen)car.angle=a;
  const d=dist(car,p);closest=Math.min(closest,d);if(d<33&&p.z<24&&s.alert>0&&!sheltered){hit(s,9,'Vehicle de seguiment! Vola o busca refugi.');p.vx*=.95;p.vy*=.95}
 }
 if(s.alert>0){const hide=sheltered;const clear=closest>195||p.z>52||hide;s.escape=clamp(s.escape+(clear?-dt*(hide?3:p.z>52?2.8:1.4):dt*.65),0,12);s.alert=s.escape/12*100;if(s.escape<=0){s.alert=0;award(s,20);note(s,'Persecució superada! +20 crèdits','escape')}}
}
return {W,H,garage,safe,dock,buildings,bridges,canal,missions,secret,blocked,water,create,step,interact,repair,upgrade,near,dist};
});
