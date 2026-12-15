/* Original BiciPark arcade games. Pure deterministic simulation, independent of the renderer. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RetroArcade=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=960,H=560,clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const games={
 express:{name:'Velo Express',kicker:'MISSATGERIA URBANA',theme:'express',desc:'Reparteix paquets per tres barris, prioritza els encàrrecs urgents i repara la bici als tallers.',brief:'Mou la bici pel carrer. Quan el marcador d’una parada arribi a la línia verda, acosta-t’hi i prem Espai. Evita els obstacles i recull les eines dels tallers per recuperar una vida.',controls:[['← →','Canvia de carril'],['↑ ↓','Accelera / frena'],['Espai','Entrega a la parada']],goal:'Completa almenys 8 de les 12 entregues. Una entrega perfecta val més.'},
 bmx:{name:'BMX Flow',kicker:'CIRCUIT DE TERRA',theme:'bmx',desc:'Tres circuits de terra, dues voltes, tres rivals més actius i zones d’impuls.',brief:'Pedala amb ↑, controla la traçada amb ← → i salta amb Espai damunt de les rampes. Un salt ben cronometrat recarrega la resistència. Gira a l’aire per sumar un truc extra.',controls:[['↑ ↓','Pedala / frena'],['← →','Desplaça’t dins del circuit'],['Espai','Salta a les rampes']],goal:'Completa dues voltes. Avança els tres rivals i salta a les zones grogues.'},
 ridge:{name:'Ridge Rush',kicker:'DESCENS MTB',theme:'ridge',desc:'Tres pistes de muntanya amb revolts, roques, rampes, rivals i punts de reparació.',brief:'Gira la bicicleta amb ← →, accelera amb ↑, frena amb ↓ i salta amb Espai. Passa per les portes verdes, avança els rivals i repara la bici als punts blaus.',controls:[['← →','Gira a esquerra / dreta'],['↑ ↓','Accelera / frena'],['Espai','Salta']],goal:'Arriba a la meta amb integritat, recull portes i supera la teva marca.'},
 fruit:{name:'Fruit Sprint',kicker:'AVITUALLAMENT FRESC',theme:'fruit',desc:'Les caixes de fruita cauen del mercat! Talla-les al vol i prepara avituallaments per als ciclistes.',brief:'Arrossega el dit o el ratolí sobre les fruites abans que caiguin. Evita les peces metàl·liques. Si jugues amb teclat, tria la columna i prem Espai.',controls:[['Arrossega','Talla les fruites'],['← →','Tria columna'],['Espai','Talla a la columna']],goal:'Omple cistelles de tres tipus de fruita; encadena talls i supera el rècord en 60 segons.'}
};
const FRUITS=[{id:'apple',name:'Poma',color:'#ff596c',flesh:'#fff1bf'},{id:'orange',name:'Taronja',color:'#ffad30',flesh:'#ffdf75'},{id:'pear',name:'Pera',color:'#b4df5d',flesh:'#f7f5b5'},{id:'melon',name:'Síndria',color:'#48b77b',flesh:'#ff7291'},{id:'berry',name:'Maduixa',color:'#e84479',flesh:'#ffc5cd'}];
const lanes=[-0.70,0,0.70];
const courses={
 express:[{name:'Barri verd',length:1440},{name:'Port i mercat',length:1620},{name:'Ciutat nocturna',length:1800}],
 bmx:[{name:'Terra rossa',length:1320},{name:'Bosc BMX',length:1440},{name:'Circuit nocturn',length:1540}],
 ridge:[{name:'Alps',length:2000},{name:'Bosc de pi',length:2250},{name:'Serra roja',length:2500}],
 fruit:[{name:'Mercat',length:60}]
};
function random(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function base(id,seed){return {id,seed:seed>>>0,status:'play',score:0,time:0,notice:'',noticeTime:0,events:[],uid:1,flash:0}}
function message(s,txt,type='good'){s.notice=txt;s.noticeTime=1.8;s.events.push({type});if(s.events.length>30)s.events.shift()}
function courseX(d){return Math.sin(d/155)*98+Math.sin(d/360)*82}
function create(id,seed=42,course=0,arcade=false){
 if(!games[id])id='express';const s=base(id,seed);s.course=clamp(Math.floor(Number(course)||0),0,courses[id].length-1);s.courseName=courses[id][s.course].name;s.arcade=!!arcade&&id!=='fruit';
 if(id==='express'){
  Object.assign(s,{x:0,d:0,speed:57,length:courses.express[s.course].length,health:3,delivered:0,missed:0,combo:0,cooldown:0,objects:[],urgent:0,repairs:0});
  for(let i=0;i<12;i++){const d=100+i*(s.length-230)/11;const x=lanes[(i*2+Math.floor(random(s)*2))%3];s.objects.push({id:s.uid++,kind:'stop',d,x,urgent:i%3===2,done:false});if(i>0)s.objects.push({id:s.uid++,kind:'obstacle',d:d-48,x:lanes[Math.floor(random(s)*3)],moving:i%3===0,phase:i*.8,done:false})}
  for(const f of [.34,.70])s.objects.push({id:s.uid++,kind:'repair',d:s.length*f,x:lanes[Math.floor(random(s)*3)],done:false});
 }else if(id==='bmx'){
  Object.assign(s,{d:0,length:courses.bmx[s.course].length,speed:24,x:0,energy:100,jump:0,tricks:0,boost:0,ramps:[],spin:0,stunts:0,pads:[],draft:0,rivals:[{d:0,speed:44,lane:-.68,color:'#ffc46b'},{d:0,speed:49,lane:.68,color:'#c9a5ff'},{d:0,speed:46,lane:.32,color:'#fa7ba2'}]});
  for(let i=0;i<8;i++)s.ramps.push({d:100+i*(s.length-230)/7,done:false});for(let i=0;i<5;i++)s.pads.push({d:175+i*(s.length-350)/4,x:lanes[i%3],done:false});
 }else if(id==='ridge'){
  Object.assign(s,{d:0,length:courses.ridge[s.course].length,speed:45,x:0,health:100,jump:0,tricks:0,gates:0,passed:0,boost:0,objects:[],penalty:0,repairs:0,rivals:[{d:65,speed:76,lane:-.64,color:'#ffd08d'},{d:35,speed:80,lane:.65,color:'#dbb2fa'},{d:15,speed:69,lane:0,color:'#fa9f9c'}]});
  for(let i=0;i<20;i++){const d=90+i*(s.length-214)/19,x=lanes[Math.floor(random(s)*3)];s.objects.push({id:s.uid++,kind:'gate',d,x,done:false});s.objects.push({id:s.uid++,kind:i%3===1?'ramp':'rock',d:d+44,x:lanes[(lanes.indexOf(x)+1+i%2)%3],done:false})}
  for(const f of [.29,.63,.87])s.objects.push({id:s.uid++,kind:'repair',d:s.length*f,x:lanes[Math.floor(random(s)*3)],done:false});
 }else Object.assign(s,{objects:[],parts:[],spawn:.2,remaining:60,health:5,cuts:0,missed:0,baskets:0,combo:0,bestCombo:0,order:[],cursor:1,swipe:0,streak:0,lastCut:-5,request:[],batch:0,nextGold:9,juice:[],multiCuts:0});
 if(s.arcade&&id==='express')s.tosses=[];
 if(s.arcade&&id==='bmx'){s.hazards=[];for(let i=0;i<9;i++){let d=135+i*(s.length-230)/9;if(s.ramps.some(r=>Math.abs(r.d-d)<25))d+=35;s.hazards.push({d,x:lanes[(i+s.course)%3],done:false});}}
 if(s.arcade&&id==='ridge'){s.spin=0;s.stunts=0;s.checkpoint=500;}
 if(id==='fruit')nextOrder(s);
 return s;
}
function nextOrder(s){s.request=[];while(s.request.length<3){const i=Math.floor(random(s)*FRUITS.length);if(!s.request.includes(i))s.request.push(i)}s.order=[];}
function spawnFruit(s){
 const batch=1+Math.min(3,Math.floor(s.time/14));for(let i=0;i<batch;i++){const type=random(s)<Math.min(.20,.09+s.time*.001)?-1:Math.floor(random(s)*FRUITS.length);
 const x=100+random(s)*760;s.objects.push({id:s.uid++,type,x,y:-30-random(s)*80,vx:(random(s)-.5)*85,vy:100+s.time*2+random(s)*75,r:type===-1?26:30+random(s)*8,rot:random(s)*6,spin:(random(s)-.5)*2});}
 if(s.time>=s.nextGold){s.nextGold+=9;s.objects.push({id:s.uid++,type:Math.floor(random(s)*FRUITS.length),gold:true,x:180+random(s)*600,y:-35,vx:0,vy:130,r:38,rot:0,spin:.8})}
}
function distSegment(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,t=clamp(((px-x1)*dx+(py-y1)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(px-x1-t*dx,py-y1-t*dy)}
function cut(s,a,b){
 if(s.id!=='fruit'||s.status!=='play'||!a||!b||![a.x,a.y,b.x,b.y].every(Number.isFinite))return 0;
 let count=0;
 for(const f of s.objects){if(f.dead||distSegment(f.x,f.y,a.x,a.y,b.x,b.y)>f.r+2)continue;f.dead=true;
  if(f.type<0){s.health--;s.combo=0;s.streak=0;s.flash=.28;message(s,'Peça metàl·lica! −1 vida','bad');continue}
  count++;s.cuts++;s.combo=s.time-s.lastCut<.65?s.combo+1:1;s.bestCombo=Math.max(s.bestCombo,s.combo);s.lastCut=s.time;
  const points=15+Math.min(s.combo-1,9)*4+(f.gold?100:0);s.score+=points;if(f.gold){s.health=Math.min(5,s.health+1);message(s,'Fruita daurada! +100 i +1 vida')}for(let j=0;j<8;j++){const a=j*Math.PI/4+f.rot;s.juice.push({x:f.x,y:f.y,vx:Math.cos(a)*(65+j*8),vy:Math.sin(a)*110-30,life:.45,color:FRUITS[f.type].flesh})}if(s.juice.length>120)s.juice.splice(0,s.juice.length-120);for(const direction of [-1,1])s.parts.push({x:f.x,y:f.y,vx:direction*105+f.vx,vy:-65,rot:f.rot,spin:direction*3,type:f.type,r:f.r,side:direction,life:.8});
  if(s.request.includes(f.type)&&!s.order.includes(f.type)){s.order.push(f.type);if(s.order.length===3){s.baskets++;s.score+=120;message(s,'Avituallament complet! +120');nextOrder(s)}else message(s,'Fruita per a la cistella!') }
  else message(s,s.combo>=3?'Combo ×'+s.combo:'+'+points+' punts');
 }
 if(count>=2){s.multiCuts++;s.score+=(count-1)*25;if(!s.objects.some(o=>o.dead&&o.type<0))message(s,'Tall múltiple ×'+count+' · +'+(count-1)*25)}s.objects=s.objects.filter(f=>!f.dead);if(s.health<=0){s.health=0;s.status='over'}return count;
}
function action(s,k){
 if(s.status!=='play')return false;
 if(s.id==='fruit'){
  if(k==='left'||k==='right'){s.cursor=clamp(s.cursor+(k==='left'?-1:1),0,2);return true}
  if(k==='main'){const min=s.cursor*W/3,max=min+W/3;const target=s.objects.filter(o=>o.x>=min&&o.x<max&&o.y>0&&o.y<H).sort((a,b)=>b.y-a.y)[0];if(target){cut(s,{x:target.x-target.r-3,y:target.y},{x:target.x+target.r+3,y:target.y});return true}}
 }else if(s.id==='express'&&k==='main'&&s.cooldown<=0){
  const p=s.objects.filter(o=>o.kind==='stop'&&!o.done&&Math.abs(o.d-s.d)<=(s.arcade?24:17)&&Math.abs(o.x-s.x)<=(s.arcade?.56:.34)).sort((a,b)=>Math.abs(a.d-s.d)-Math.abs(b.d-s.d))[0];s.cooldown=.26;if(s.arcade)s.tosses.push({from:s.x,to:p?p.x:clamp(s.x+(s.x<0?-.5:.5),-1,1),d:p?p.d:s.d+14,age:0,success:!!p});
  if(p){p.done=true;s.delivered++;s.combo++;const perfect=Math.abs(p.d-s.d)<5;s.score+=(perfect?150:100)+Math.min(s.combo-1,5)*15+(p.urgent?100:0);if(p.urgent)s.urgent++;message(s,p.urgent?'Entrega urgent! +100 extra':perfect?'Entrega perfecta!':'Entrega feta!');return true}
  message(s,'Acosta’t a la parada quan arribi a la línia','bad');return false;
 }else if((s.id==='bmx'||s.id==='ridge')&&k==='main'&&s.jump<=0){
  s.jump=.72;if(s.id==='bmx'||s.arcade)s.spin=0;const ramp=(s.id==='bmx'?s.ramps:s.objects).find(o=>!o.done&&Math.abs(o.d-s.d)<(s.id==='bmx'?22:18)&&(s.id==='bmx'||o.kind==='ramp'&&Math.abs(o.x-s.x)<.46));
  if(ramp){ramp.done=true;s.tricks++;s.boost=1.75;s.score+=100;if(s.id==='bmx')s.energy=clamp(s.energy+24,0,100);message(s,'Salt perfecte! +100')}return true
 }return false
}
function move(s,input,dt){
 const dir=(input.right?1:0)-(input.left?1:0);s.x=clamp(s.x+dir*dt*(s.id==='express'?1.9:s.id==='bmx'?1.65:1.5),-.95,.95);
 const acceleration=input.down?-65:input.up?25:0;
 if(s.id==='express')s.speed=clamp(s.speed+(acceleration+(57-s.speed)*2)*dt,25,86);
 if(s.id==='bmx'){s.energy=clamp(s.energy+(input.up?-8:4)*dt,0,100);s.draft=s.rivals.some(r=>r.d>s.d&&r.d-s.d<42&&Math.abs(r.lane-s.x)<.46)?1:0;const target=input.down?16:input.up&&s.energy>0?(s.arcade?64:57):39;s.speed+=(target+(s.boost>0?15:0)+s.draft*6-s.speed)*Math.min(1,dt*2)}
 if(s.id==='ridge'){const target=input.down?28:input.up?(s.arcade?125:100):72;s.speed+=(target+(s.boost>0?18:0)-s.speed)*Math.min(1,dt*1.6)}
 s.d=Math.min(s.length,s.d+s.speed*dt);
}
function step(s,input={},dt=1/60){
 if(s.status!=='play'||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);s.time+=dt;s.noticeTime=Math.max(0,s.noticeTime-dt);s.flash=Math.max(0,s.flash-dt);
 if(s.id==='fruit'){
  s.remaining=Math.max(0,60-s.time);s.spawn-=dt;if(s.spawn<=0){spawnFruit(s);s.spawn=Math.max(.42,1.10-s.time*.008)}
  for(const f of s.objects){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*95;f.rot+=f.spin*dt;if(f.x<f.r){f.x=f.r;f.vx=Math.abs(f.vx)}if(f.x>W-f.r){f.x=W-f.r;f.vx=-Math.abs(f.vx)}if(f.y>H+f.r){f.dead=true;if(f.type>=0){s.missed++;s.combo=0;if(s.missed%5===0){s.health--;message(s,'5 fruites perdudes · −1 vida','bad')}}}}
  s.objects=s.objects.filter(f=>!f.dead);for(const p of s.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.rot+=p.spin*dt;p.life-=dt}s.parts=s.parts.filter(p=>p.life>0);for(const q of s.juice){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=220*dt;q.life-=dt}s.juice=s.juice.filter(q=>q.life>0);
  if(s.health<=0){s.health=0;s.status='over'}else if(s.remaining===0){s.status='win';s.score+=s.baskets*30;message(s,'Torn completat!')}return;
 }
 const old=s.d,air=s.jump>0;move(s,input,dt);if(s.jump>0)s.jump=Math.max(0,s.jump-dt);if((s.id==='bmx'||s.id==='ridge'&&s.arcade)&&air){s.spin+=(Number(!!input.right)-Number(!!input.left))*dt*550;if(s.jump===0&&Math.abs(s.spin)>=240){s.stunts++;s.score+=120;message(s,'Gir aeri! +120')}}if(s.boost>0)s.boost=Math.max(0,s.boost-dt);
 if(s.id==='express'){
  s.cooldown=Math.max(0,s.cooldown-dt);if(s.arcade){for(const t of s.tosses)t.age+=dt;s.tosses=s.tosses.filter(t=>t.age<.48);}
  for(const o of s.objects){if(o.done)continue;if(o.moving)o.visualX=clamp(o.x+Math.sin(s.time*1.3+o.phase)*.24,-.95,.95);if(o.kind==='repair'&&old<=o.d&&s.d>=o.d){o.done=true;if(Math.abs(s.x-o.x)<.35){s.health=Math.min(3,s.health+1);s.repairs++;s.score+=65;message(s,'Bici reparada!')}}else if(o.kind==='stop'&&s.d-o.d>(s.arcade?25:18)){o.done=true;s.missed++;s.combo=0}else if(o.kind==='obstacle'&&old<=o.d&&s.d>=o.d){o.done=true;if(Math.abs(s.x-(o.visualX??o.x))<.30){s.health--;s.speed=25;s.combo=0;s.flash=.4;message(s,'Obstacle! −1 vida','bad')}}}
  if(s.health<=0){s.status='over';return}
  if(s.d>=s.length){s.status=s.delivered>=8?'win':'over';if(s.status==='win')s.score+=s.health*150;message(s,s.status==='win'?'Ruta completada!':'Calen 8 entregues');}
 }
 if(s.id==='bmx'){
 if(s.arcade)for(const h of s.hazards){if(h.done||old>h.d||s.d<h.d)continue;h.done=true;if(Math.abs(h.x-s.x)<.28){if(air){s.score+=45;message(s,'Obstacle superat! +45')}else{s.speed*=.45;s.energy=Math.max(0,s.energy-18);s.flash=.3;message(s,'Impacte! −18 energia','bad')}}}
 for(const p of s.pads)if(!p.done&&old<=p.d&&s.d>=p.d){p.done=true;if(Math.abs(s.x-p.x)<.35){s.energy=clamp(s.energy+18,0,100);s.boost=1.6;s.score+=65;message(s,'Zona turbo!')}}
 for(const [j,r] of s.rivals.entries()){r.d=Math.min(s.length,r.d+(r.speed+s.course*2+Math.sin(s.time*1.3+j)*3)*dt);r.lane=clamp(r.lane+Math.sin(s.time*.7+j)*.22*dt,-.92,.92)}if(s.d>=s.length){s.place=1+s.rivals.filter(r=>r.d>=s.length).length;s.status='win';s.score+=Math.max(100,800-(s.place-1)*200);message(s,'Meta · '+s.place+' posició!')}}
 if(s.id==='ridge'){
  if(s.arcade&&s.d>=s.checkpoint){s.score+=100;message(s,'Punt de control! +100');s.checkpoint+=500}
  for(const [j,r] of s.rivals.entries()){r.d=Math.min(s.length,r.d+(r.speed+s.course*2+Math.sin(s.time+j)*4)*dt);r.lane=clamp(r.lane+Math.sin(s.time*.65+j)*.3*dt,-.91,.91)}
  for(const o of s.objects){if(o.done||old>o.d||s.d<o.d)continue;o.done=true;
   if(o.kind==='gate'){s.passed++;if(Math.abs(s.x-o.x)<.37){s.gates++;s.score+=80;message(s,'Porta superada! +80')}else{s.penalty+=2;message(s,'Porta perduda +2 s','bad')}}
   else if(o.kind==='repair'&&Math.abs(s.x-o.x)<.37){s.health=Math.min(100,s.health+30);s.repairs++;s.score+=80;message(s,'Reparació +30%')}
   else if(o.kind==='rock'&&Math.abs(s.x-o.x)<.33&&!air){s.health=Math.max(0,s.health-20);s.speed=26;s.penalty+=3;s.flash=.45;message(s,'Impacte! +3 s','bad')}
   else if(o.kind==='ramp'&&Math.abs(s.x-o.x)<.33&&air){s.tricks++;s.score+=60;message(s,'Salt de rampa! +60')}
  }
  if(s.health<=0){s.status='over';return}if(s.d>=s.length){s.place=1+s.rivals.filter(r=>r.d>=s.length).length;s.status='win';s.score+=Math.max(0,Math.round(1200-(s.time+s.penalty)*20))+s.health*3+Math.max(0,400-(s.place-1)*100);message(s,'Descens completat · '+s.place+'a posició!')}
 }
}
function nextStop(s){return s.id==='express'?s.objects.find(o=>o.kind==='stop'&&!o.done):null}
function rank(s){return s.place||1+s.rivals.filter(r=>r.d>s.d).length}
function summary(s){if(s.id==='express')return s.delivered+'/12 entregues · '+s.urgent+' urgents · '+s.repairs+' reparacions';if(s.id==='bmx')return (s.place||rank(s))+'a posició · '+s.tricks+' salts perfectes · '+s.stunts+' girs · '+s.time.toFixed(1)+' s';if(s.id==='ridge')return rank(s)+'a posició · '+s.gates+'/'+s.passed+' portes · '+(s.time+s.penalty).toFixed(1)+' s · '+s.tricks+' salts';return s.cuts+' fruites · '+s.baskets+' cistelles · combo màxim ×'+s.bestCombo;}
return {W,H,games,courses,FRUITS,lanes,create,step,action,cut,rank,nextStop,summary,courseX,clamp,distSegment};
});
