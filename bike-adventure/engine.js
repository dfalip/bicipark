(function(root,factory){const engine=factory();if(typeof module==='object'&&module.exports)module.exports=engine;else root.BikeAdventure=engine;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ZONES=[
 {id:'city',name:'Ciutat del Sol',type:'city',length:3000,garage:1100,goal:2900,ramp:[620,1450,2250],hazards:[950,1830,2620]},
 {id:'forest',name:'Bosc de les Bruixes',type:'forest',length:3400,garage:1500,goal:3300,ramp:[560,1190,2050,2800],hazards:[850,1830,2540,3050]},
 {id:'coast',name:'Costa Blava',type:'coast',length:3800,garage:1800,goal:3700,ramp:[650,1360,2430,3200],hazards:[1020,2120,2900,3500]}
];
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
function coinsFor(zone){const z=ZONES[zone],out=[];for(let x=390;x<z.goal-70;x+=175)out.push({x,y:terrain(zone,x)-46,id:zone+':'+x});return out;}
function create(profile={},saved={}){
 const zone=Number.isInteger(saved.zone)?clamp(saved.zone,0,ZONES.length-1):0;
 const owned=Array.isArray(saved.owned)?['street',...BIKES.slice(1).filter(b=>saved.owned.includes(b.id)).map(b=>b.id)]:['street'];
 const safe=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
 const completed=Array.isArray(saved.completed)?ZONES.map((z,i)=>i).filter(i=>saved.completed.includes(i)):[];
 const unlocked=completed.includes(1)?2:completed.includes(0)?1:0;
 const z=Math.min(zone,unlocked);
 return {profile:avatar(profile),zone:z,x:100,air:0,vy:0,angle:0,rot:0,v:0,mode:'walk',bike:owned.includes(saved.bike)?saved.bike:'street',owned,coins:clamp(safe(saved.coins),0,1000000),score:clamp(safe(saved.score),0,100000000),tricks:clamp(safe(saved.tricks),0,1000000),integrity:Number.isFinite(saved.integrity)?clamp(Math.round(saved.integrity),0,100):100,upgrade:clamp(safe(saved.upgrade),0,3),completed,unlocked,collected:new Set(Array.isArray(saved.collected)?saved.collected.filter(v=>typeof v==='string'&&/^\d:\d+$/.test(v)).slice(0,200):[]),hit:new Set(),garageOpen:false,roadside:false,finished:false,notice:'Troba la bicicleta!',noticeTime:4,flash:0,dir:1};
}
function snapshot(s){return {profile:s.profile,zone:s.zone,bike:s.bike,owned:s.owned.slice(),coins:s.coins,score:s.score,tricks:s.tricks,integrity:s.integrity,upgrade:s.upgrade,completed:s.completed.slice(),collected:[...s.collected]};}
function message(s,t){s.notice=t;s.noticeTime=3.5;}
const near=(a,b,r=75)=>Math.abs(a-b)<=r;
function interact(s){
 if(s.mode==='walk'&&near(s.x,260,70)){s.mode='ride';s.v=0;s.dir=1;message(s,'Bici equipada! Pedala i busca les rampes.');return 'bike';}
 if(s.mode==='ride'&&s.air===0&&near(s.x,ZONES[s.zone].garage,100)&&Math.abs(s.v)<60){s.v=0;s.garageOpen=true;s.roadside=false;message(s,'Benvingut al taller.');return 'garage';}
 return null;
}
function openRepair(s){
 if(s.mode!=='ride'||s.air>0||s.finished||s.garageOpen)return false;
 s.v=0;s.roadside=!near(s.x,ZONES[s.zone].garage,100);s.garageOpen=true;
 message(s,s.roadside?'Assistència mecànica: reparació gratuïta.':'Benvingut al taller.');return true;
}
function service(s,action){
 if(!s.garageOpen)return false;
 if(action==='repair'){if(s.integrity===100){message(s,'La bici està com nova!');return true;}s.integrity=100;message(s,'Bicicleta reparada al 100%!');return true;}
 if(s.roadside)return false;
 if(action==='upgrade'){const cost=25+20*s.upgrade;if(s.upgrade>=3||s.coins<cost)return false;s.coins-=cost;s.upgrade++;message(s,'Millora de rendiment instal·lada!');return true;}
 const b=BIKES.find(b=>b.id===action);if(!b)return false;if(!s.owned.includes(b.id)){if(s.coins<b.price)return false;s.coins-=b.price;s.owned.push(b.id);}s.bike=b.id;message(s,b.name+' equipada!');return true;
}
function travel(s,zone){if(!Number.isInteger(zone)||zone<0||zone>s.unlocked)return false;s.zone=zone;s.x=100;s.v=0;s.air=0;s.vy=0;s.angle=0;s.rot=0;s.dir=1;s.mode='walk';s.finished=false;s.garageOpen=false;s.roadside=false;s.hit.clear();message(s,'Busca la bicicleta. Nova ruta!');return true;}
function jump(s){if(s.mode!=='ride'||s.air>0||s.garageOpen||s.finished||Math.abs(s.v)<20)return false;s.air=1;s.vy=bike(s).jump+Math.abs(s.v)*.25;s.angle=0;s.rot=0;message(s,'A l’aire! Fes una volta amb ← / →');return true;}
function tick(s,input={},dt=1/60){
 if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.05);
 s.noticeTime=Math.max(0,s.noticeTime-dt);s.flash=Math.max(0,s.flash-dt);
 if(s.garageOpen||s.finished)return;
 const z=ZONES[s.zone];
 if(s.mode==='walk'){
  let direction=(input.right?1:0)-(input.left?1:0);if(!direction&&input.accel)direction=s.dir;
  s.v=direction*145;s.x=clamp(s.x+s.v*dt,35,z.goal);if(direction)s.dir=direction;return;
 }
 const b=bike(s);let speed=(b.speed+s.upgrade*22)*(s.integrity===0?.55:1);
 const desired=(input.right?1:0)-(input.left?1:0);
 let magnitude=Math.abs(s.v);
 const opposing=s.air===0&&desired!==0&&desired!==s.dir;
 // An opposite direction brakes automatically, then turns; no separate brake key is needed.
 if(opposing){magnitude=Math.max(0,magnitude-650*dt);if(magnitude===0)s.dir=desired;}
 const throttle=!input.brake&&(input.accel||(s.air===0&&desired===s.dir));
 if(!opposing){if(input.brake)magnitude=Math.max(0,magnitude-460*dt);else if(throttle)magnitude+=(b.accel+s.upgrade*18)*dt;else magnitude=Math.max(0,magnitude-48*dt);}
 s.v=clamp(magnitude,0,speed)*s.dir;const prev=s.x;s.x=clamp(s.x+s.v*dt,25,z.goal);
 if(s.x===25&&s.v<0)s.v=0;
 if(input.jump)jump(s);
 if(s.air>0){const spin=(input.right?1:0)-(input.left?1:0);s.rot+=spin*5.6*dt;s.angle=s.rot;s.air+=s.vy*dt;s.vy-=535*dt;
  if(s.air<=0){s.air=0;s.vy=0;const rotation=Math.abs(s.rot),laps=Math.floor((rotation+.35)/(Math.PI*2)),tilt=Math.abs(Math.atan2(Math.sin(s.rot),Math.cos(s.rot)));
   if(tilt>.85){s.integrity=Math.max(0,s.integrity-18);s.v*=.42;s.flash=.5;message(s,'Aterrada dura! −18% estat de la bici.');}
   else if(laps>0){s.tricks+=laps;s.coins+=laps*12;s.score+=laps*250;message(s,laps===1?'VOLTA COMPLETA! +250 punts':laps+' VOLTES! +'+laps*250+' punts');}
   else{ s.score+=20;message(s,'Bon aterratge! +20 punts');}
   s.angle=0;s.rot=0;
  }
 } else if(Math.abs(s.v)>150&&z.ramp.some(r=>(prev<r&&s.x>=r)||(prev>r&&s.x<=r))){s.air=1;s.vy=b.jump*.88+Math.abs(s.v)*.3;s.rot=0;message(s,'RAMPA! Mantén ← o → per fer trucs.');}
 for(const coin of coinsFor(s.zone)){if(!s.collected.has(coin.id)&&near(s.x,coin.x,23)&&s.air<110){s.collected.add(coin.id);s.coins+=5;s.score+=30;}}
 for(const h of z.hazards){if(!s.hit.has(h)&&((prev<h&&s.x>=h)||(prev>h&&s.x<=h))){s.hit.add(h);if(s.air<22&&Math.abs(s.v)>100){s.integrity=Math.max(0,s.integrity-12);s.v*=.65;s.flash=.35;message(s,'Obstacle! Salta per evitar-lo.');}}}
 if(s.x>=z.goal&&s.air===0){s.x=z.goal;s.v=0;s.finished=true;if(!s.completed.includes(s.zone)){s.completed.push(s.zone);s.coins+=30;s.score+=500;}s.unlocked=s.completed.includes(1)?2:s.completed.includes(0)?1:0;message(s,'RUTA COMPLETADA!');}
}
return {ZONES,BIKES,DEFAULT,avatar,terrain,bike,coinsFor,create,snapshot,interact,openRepair,service,travel,jump,tick,near};
});
