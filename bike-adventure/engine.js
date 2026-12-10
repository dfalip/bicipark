(function(root,factory){const engine=factory();if(typeof module==='object'&&module.exports)module.exports=engine;else root.BikeAdventure=engine;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ZONES=[
 {id:'city',name:'Ciutat del Sol',type:'city',length:3000,garage:1100,goal:2900,ramp:[620,1450,2250],hazards:[950,1830,2620]},
 {id:'forest',name:'Bosc de les Bruixes',type:'forest',length:3400,garage:1500,goal:3300,ramp:[560,1190,2050,2800],hazards:[850,1830,2540,3050]},
 {id:'coast',name:'Costa Blava',type:'coast',length:3800,garage:1800,goal:3700,ramp:[650,1360,2430,3200],hazards:[1020,2120,2900,3500]}
];
const DEPTH={min:-80,max:96};
const BIKES=[
 {id:'street',name:'City Rookie',price:0,speed:360,accel:210,jump:290,color:'#f75b47'},
 {id:'bmx',name:'Neon BMX',price:45,speed:390,accel:260,jump:355,color:'#e6b941'},
 {id:'mtb',name:'Trail Pro',price:90,speed:425,accel:285,jump:375,color:'#42d9b0'}
];
const DEFAULT={gender:'female',skin:'light',hair:'long',color:'brown'};
const CHOICES={gender:['female','male'],skin:['light','dark'],hair:['long','short'],color:['brown','blond']};
function avatar(v={}){return Object.fromEntries(Object.keys(DEFAULT).map(k=>[k,CHOICES[k].includes(v?.[k])?v[k]:DEFAULT[k]]));}
function terrain(zone,x){
 const z=ZONES[zone],base=344;
 let h=zone===0?10*Math.sin(x/260):zone===1?25*Math.sin(x/220)+9*Math.sin(x/77):14*Math.sin(x/290)+7*Math.sin(x/130);
 for(const r of z.ramp){const d=(x-r)/90;if(Math.abs(d)<1)h+=55*Math.pow(Math.cos(d*Math.PI/2),2);}
 return base-h;
}
function bike(s){return BIKES.find(b=>b.id===s.bike)||BIKES[0];}
function coinsFor(zone){const z=ZONES[zone],out=[];for(let x=390;x<z.goal-70;x+=175)out.push({x,depth:0,y:terrain(zone,x)-46,id:zone+':'+x});for(let i=0,x=470;x<z.goal-150;x+=360,i++){const depth=i%2===0?-58:72;out.push({x,depth,y:terrain(zone,x)+depth-24,id:zone+':'+(10000+x)});}return out;}
function deliveryFor(zone){const z=ZONES[zone];return {pickup:{x:Math.round(z.length*.18),depth:-58},drop:{x:Math.round(z.length*.72),depth:73},reward:25};}
// A safehouse in every unlocked zone. In-game time runs only while exploring.
function homeFor(zone){return {x:110,depth:-65,name:['Casa del Sol','Cabana del Bosc','Casa de la Costa'][zone]};}
function timeOf(s){const minutes=Math.floor(s.minutes%1440),hour=Math.floor(minutes/60);return {day:Math.floor(s.minutes/1440)+1,hour,minute:minutes%60,label:String(hour).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0'),night:hour<6||hour>=20};}
function darkness(s){const h=(s.minutes%1440)/60;return h<5||h>=21?.72:h<7?.72*(7-h)/2:h>=19?.72*(h-19)/2:0;}
function park(s){if(s.mode!=='ride'||s.air>0||s.garageOpen||s.homeOpen||s.finished)return false;s.parked={x:s.x,depth:s.depth};s.mode='walk';s.v=0;s.sideV=0;message(s,'Bici aparcada. Torna-hi i prem E per pujar-hi.');return true;}
function toggleBike(s){if(s.mode==='ride')return park(s);if(s.air>0||s.homeOpen||s.garageOpen||s.finished||!nearPoint(s,s.parked,70,36))return false;s.mode='ride';s.v=0;s.sideV=0;s.depth=s.parked.depth;message(s,'Bici equipada!');return true;}
function enterHome(s){if(s.mode==='ride'){park(s);const h=homeFor(s.zone);s.parked={x:h.x+90,depth:-15};}s.v=0;s.sideV=0;s.homeOpen=true;message(s,'Ja ets a casa!');return 'home';}
function homeAction(s,action){
 if(!s.homeOpen)return false;
 if(action==='sleep'){const morning=Math.floor(s.minutes/1440)*1440+420;s.minutes=s.minutes<morning?morning:morning+1440;s.energy=100;s.nights++;s.dailyDistance=0;s.dailyDay=timeOf(s).day;message(s,'Bon dia! Energia al 100%.');}
 else if(action==='save'){message(s,'Partida desada a casa.');}
 else return false;
 s.checkpoint=true;s.homeBike={...s.parked};return true;
}
function daily(s,dt,distance){
 s.minutes+=dt*6;const day=timeOf(s).day;if(day!==s.dailyDay){s.dailyDay=day;s.dailyDistance=0;}
 if(distance>0){s.energy=clamp(s.energy-distance/55,0,100);if(s.mode==='ride'&&s.rewardDay!==day){s.dailyDistance=Math.min(600,s.dailyDistance+distance);if(s.dailyDistance>=600){s.rewardDay=day;s.coins+=20;s.score+=150;message(s,'REPTE DIARI COMPLETAT! +20 monedes · +150 punts');}}}
}
function speedOf(s){return Math.hypot(s.v,s.sideV||0);}
function controls(keys,held=()=>false,jump=false,arrowJump=false){
 const has=k=>keys.has(k);
 return {left:has('ArrowLeft')||has('a')||held('left'),right:has('ArrowRight')||has('d')||held('right'),up:(!arrowJump&&has('ArrowUp'))||has('w')||held('up'),down:has('ArrowDown')||has('s')||held('down'),accel:has('Shift')||has('Control')||held('accel'),brake:has('x')||held('brake'),jump};
}
function jumpKey(k,arrowJump=false){return k===' '||k==='j'||arrowJump&&k==='ArrowUp';}
function nearPoint(s,p,rx=70,rz=38){return near(s.x,p.x,rx)&&near(s.depth||0,p.depth||0,rz);}
function target(s){
 if(s.finished||s.garageOpen||s.homeOpen||s.air>0)return null;
 if(nearPoint(s,homeFor(s.zone),62,30)&&(s.mode==='walk'||speedOf(s)<75))return 'home';
 if(s.mode==='walk')return nearPoint(s,s.parked,70,36)?'bike':null;
 const z=ZONES[s.zone],d=deliveryFor(s.zone);
 if(nearPoint(s,{x:z.garage,depth:0},100,40)&&speedOf(s)<60)return 'garage';
 if(!s.delivered.includes(s.zone)){
  const here=s.carrying?d.drop:d.pickup;
  if(nearPoint(s,here,70,34)&&speedOf(s)<110)return s.carrying?'delivery-drop':'delivery-pickup';
 }
 return null;
}
function freeRoam(s){if(!s.finished)return false;s.finished=false;s.goalSeen=true;message(s,'Exploració lliure! Busca les missions, el taller i les monedes.');return true;}

function create(profile={},saved={}){
 const zone=Number.isInteger(saved.zone)?clamp(saved.zone,0,ZONES.length-1):0;
 const owned=Array.isArray(saved.owned)?['street',...BIKES.slice(1).filter(b=>saved.owned.includes(b.id)).map(b=>b.id)]:['street'];
 const safe=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
 const completed=Array.isArray(saved.completed)?ZONES.map((z,i)=>i).filter(i=>saved.completed.includes(i)):[];
 const unlocked=completed.includes(1)?2:completed.includes(0)?1:0;
 const z=Math.min(zone,unlocked);
 const delivered=Array.isArray(saved.delivered)?ZONES.map((z,i)=>i).filter(i=>saved.delivered.includes(i)):[];
 const minutes=Number.isFinite(saved.minutes)?clamp(saved.minutes,0,100000000):480;
 const checkpoint=saved.checkpoint===true,home=homeFor(z),day=Math.floor(minutes/1440)+1;
 const parked=checkpoint&&Number.isFinite(saved.parked?.x)&&Number.isFinite(saved.parked?.depth)?{x:clamp(saved.parked.x,25,ZONES[z].goal),depth:clamp(saved.parked.depth,DEPTH.min,DEPTH.max)}:{x:260,depth:0};
 return {profile:avatar(profile),zone:z,x:checkpoint?home.x:100,depth:checkpoint?home.depth:0,parked,homeBike:{...parked},checkpoint,homeOpen:false,minutes,energy:Number.isFinite(saved.energy)?clamp(saved.energy,0,100):100,nights:safe(saved.nights),dailyDay:day,dailyDistance:saved.dailyDay===day&&Number.isFinite(saved.dailyDistance)?clamp(saved.dailyDistance,0,600):0,rewardDay:clamp(safe(saved.rewardDay),0,day),sideV:0,distance:0,air:0,vy:0,angle:0,rot:0,v:0,mode:'walk',bike:owned.includes(saved.bike)?saved.bike:'street',owned,coins:clamp(safe(saved.coins),0,1000000),score:clamp(safe(saved.score),0,100000000),tricks:clamp(safe(saved.tricks),0,1000000),integrity:Number.isFinite(saved.integrity)?clamp(Math.round(saved.integrity),0,100):100,upgrade:clamp(safe(saved.upgrade),0,3),completed,unlocked,delivered,carrying:saved.carrying===true&&!delivered.includes(z),goalSeen:false,collected:new Set(Array.isArray(saved.collected)?saved.collected.filter(v=>typeof v==='string'&&/^\d:\d+$/.test(v)).slice(0,200):[]),hit:new Set(),garageOpen:false,roadside:false,finished:false,notice:checkpoint?'Benvingut a casa!':'Troba la bicicleta!',noticeTime:4,flash:0,dir:1};
}
function snapshot(s){return {profile:s.profile,zone:s.zone,checkpoint:s.checkpoint,parked:s.checkpoint?{...s.homeBike}:{...s.parked},minutes:s.minutes,energy:s.energy,nights:s.nights,dailyDay:s.dailyDay,dailyDistance:s.dailyDistance,rewardDay:s.rewardDay,bike:s.bike,owned:s.owned.slice(),coins:s.coins,score:s.score,tricks:s.tricks,integrity:s.integrity,upgrade:s.upgrade,completed:s.completed.slice(),delivered:s.delivered.slice(),carrying:s.carrying,collected:[...s.collected]};}
function message(s,t){s.notice=t;s.noticeTime=3.5;}
const near=(a,b,r=75)=>Math.abs(a-b)<=r;
function interact(s){
 const item=target(s);
 if(item==='home')return enterHome(s);
 if(item==='bike'){s.mode='ride';s.v=0;s.sideV=0;s.dir=1;s.depth=s.parked.depth;message(s,'Bici equipada! Explora la ciutat. Espai per saltar.');return 'bike';}
 if(item==='garage'){s.v=0;s.sideV=0;s.garageOpen=true;s.roadside=false;message(s,'Benvingut al taller.');return 'garage';}
 if(item==='delivery-pickup'){s.carrying=true;message(s,'Paquet recollit! Porta’l al punt blau del mapa.');return item;}
 if(item==='delivery-drop'){s.carrying=false;s.delivered.push(s.zone);s.coins+=deliveryFor(s.zone).reward;s.score+=300;message(s,'REPARTIMENT COMPLETAT! +25 monedes · +300 punts');return item;}
 return null;
}
function openRepair(s){
 if(s.mode!=='ride'||s.air>0||s.finished||s.garageOpen||s.homeOpen)return false;
 s.v=0;s.sideV=0;s.roadside=!nearPoint(s,{x:ZONES[s.zone].garage,depth:0},100,40);s.garageOpen=true;
 message(s,s.roadside?'Assistència mecànica: reparació gratuïta.':'Benvingut al taller.');return true;
}
function service(s,action){
 if(!s.garageOpen)return false;
 if(action==='repair'){if(s.integrity===100){message(s,'La bici està com nova!');return true;}s.integrity=100;message(s,'Bicicleta reparada al 100%!');return true;}
 if(s.roadside)return false;
 if(action==='upgrade'){const cost=25+20*s.upgrade;if(s.upgrade>=3||s.coins<cost)return false;s.coins-=cost;s.upgrade++;message(s,'Millora de rendiment instal·lada!');return true;}
 const b=BIKES.find(b=>b.id===action);if(!b)return false;if(!s.owned.includes(b.id)){if(s.coins<b.price)return false;s.coins-=b.price;s.owned.push(b.id);}s.bike=b.id;message(s,b.name+' equipada!');return true;
}
function travel(s,zone){if(!Number.isInteger(zone)||zone<0||zone>s.unlocked)return false;s.zone=zone;s.checkpoint=false;s.homeOpen=false;s.parked={x:260,depth:0};s.x=100;s.depth=0;s.sideV=0;s.distance=0;s.v=0;s.air=0;s.vy=0;s.angle=0;s.rot=0;s.dir=1;s.mode='walk';s.finished=false;s.goalSeen=false;s.carrying=false;s.garageOpen=false;s.roadside=false;s.hit.clear();message(s,'Busca la bicicleta. Nova ruta!');return true;}
function jump(s){
 if(s.air>0||s.garageOpen||s.homeOpen||s.finished)return false;
 s.air=1;s.vy=s.mode==='ride'?bike(s).jump+speedOf(s)*.25:235;
 s.angle=0;s.rot=0;s.jumpTravel=speedOf(s)>20;
 message(s,s.mode==='ride'?'Salt! A l’aire, ← / → per fer una voltereta.':'Salt a peu!');return true;
}
function advanceAir(s,input,dt){
 if(s.air<=0)return;
 if(s.mode==='ride'){const spin=(input.right?1:0)-(input.left?1:0);s.rot+=spin*5.6*dt;s.angle=s.rot;}
 s.air+=s.vy*dt;s.vy-=535*dt;
 if(s.air>0)return;
 s.air=0;s.vy=0;
 if(s.mode==='ride'){
  const rotation=Math.abs(s.rot),laps=Math.floor((rotation+.35)/(Math.PI*2)),tilt=Math.abs(Math.atan2(Math.sin(s.rot),Math.cos(s.rot)));
  if(tilt>.85){s.integrity=Math.max(0,s.integrity-18);s.v*=.42;s.sideV*=.42;s.flash=.5;message(s,'Aterrada dura! −18% estat de la bici.');}
  else if(laps>0){s.tricks+=laps;s.coins+=laps*12;s.score+=laps*250;message(s,laps===1?'VOLTA COMPLETA! +250 punts':laps+' VOLTES! +'+laps*250+' punts');}
  else if(s.jumpTravel){s.score+=20;message(s,'Bon aterratge! +20 punts');}
 }
 s.angle=0;s.rot=0;
}
function moveDepth(s,input,dt,ride=false){
 const desired=(input.down?1:0)-(input.up?1:0);
 const max=ride?155:125;
 s.sideV=desired*max;
 if(ride&&input.brake)s.sideV=0;
 const before=s.depth;s.depth=clamp(s.depth+s.sideV*dt,DEPTH.min,DEPTH.max);s.distance+=Math.abs(s.depth-before);
 if(s.depth===DEPTH.min&&s.sideV<0||s.depth===DEPTH.max&&s.sideV>0)s.sideV=0;
}
function tick(s,input={},dt=1/60){
 if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.05);
 s.noticeTime=Math.max(0,s.noticeTime-dt);s.flash=Math.max(0,s.flash-dt);
 if(s.garageOpen||s.homeOpen||s.finished)return;
 const initialDistance=s.distance;
 const z=ZONES[s.zone];
 if(s.mode==='walk'){
  let direction=(input.right?1:0)-(input.left?1:0);if(!direction&&input.accel&&!input.up&&!input.down)direction=s.dir;
  moveDepth(s,input,dt,false);s.v=direction*145*(s.sideV?.707:1);const before=s.x;s.x=clamp(s.x+s.v*dt,35,z.goal);s.distance+=Math.abs(s.x-before);if(direction)s.dir=direction;if(input.jump)jump(s);advanceAir(s,input,dt);daily(s,dt,s.distance-initialDistance);return;
 }
 moveDepth(s,input,dt,true);
 const b=bike(s);let speed=(b.speed+s.upgrade*22)*(s.integrity===0?.55:1)*(s.energy<15?.82:1);
 const desired=(input.right?1:0)-(input.left?1:0);
 let magnitude=Math.abs(s.v);
 const opposing=s.air===0&&desired!==0&&desired!==s.dir;
 // An opposite direction brakes automatically, then turns; no separate brake key is needed.
 if(opposing){magnitude=Math.max(0,magnitude-650*dt);if(magnitude===0)s.dir=desired;}
 const throttle=!input.brake&&(input.accel||(s.air===0&&desired===s.dir));
 if(!opposing){if(input.brake)magnitude=Math.max(0,magnitude-460*dt);else if(throttle)magnitude+=(b.accel+s.upgrade*18)*dt;else magnitude=Math.max(0,magnitude-48*dt);}
 s.v=clamp(magnitude,0,speed)*s.dir;const prev=s.x;s.x=clamp(s.x+s.v*dt,25,z.goal);s.distance+=Math.abs(s.x-prev);
 if((s.x===25&&s.v<0)||(s.x===z.goal&&s.v>0&&s.goalSeen))s.v=0;
 if(input.jump)jump(s);
 if(s.air>0){advanceAir(s,input,dt);}
 else if(Math.abs(s.v)>150&&Math.abs(s.depth)<29&&z.ramp.some(r=>(prev<r&&s.x>=r)||(prev>r&&s.x<=r))){s.air=1;s.vy=b.jump*.88+Math.abs(s.v)*.3;s.rot=0;s.jumpTravel=true;message(s,'RAMPA! Mantén ← o → per fer trucs.');}
 for(const coin of coinsFor(s.zone)){if(!s.collected.has(coin.id)&&nearPoint(s,coin,24,27)&&s.air<110){s.collected.add(coin.id);s.coins+=5;s.score+=30;}}
 for(const h of z.hazards){if(!s.hit.has(h)&&Math.abs(s.depth)<28&&((prev<h&&s.x>=h)||(prev>h&&s.x<=h))){s.hit.add(h);if(s.air<22&&Math.abs(s.v)>100){s.integrity=Math.max(0,s.integrity-12);s.v*=.65;s.flash=.35;message(s,'Obstacle! Salta per evitar-lo.');}}}
 daily(s,dt,s.distance-initialDistance);
 if(s.x>=z.goal&&s.air===0&&!s.goalSeen){s.goalSeen=true;s.x=z.goal;s.v=0;s.finished=true;if(!s.completed.includes(s.zone)){s.completed.push(s.zone);s.coins+=30;s.score+=500;}s.unlocked=s.completed.includes(1)?2:s.completed.includes(0)?1:0;message(s,'RUTA COMPLETADA!');}
}
return {homeFor,timeOf,darkness,park,toggleBike,homeAction,ZONES,BIKES,DEFAULT,DEPTH,avatar,terrain,bike,coinsFor,deliveryFor,speedOf,controls,jumpKey,nearPoint,target,freeRoam,create,snapshot,interact,openRepair,service,travel,jump,tick,near};
});
