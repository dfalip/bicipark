/* Original BiciPark Retro World. Simulations use a fixed logical viewport; no assets from commercial games. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RetroWorld=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=960,H=540,clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const G={
 maze:{name:'Bike Maze',genre:'Laberint urbà',icon:'🚲',color:'#bff67a',desc:'Troba els encàrrecs dels barris, recarrega les estacions i evita els rivals.',how:'Fletxes o WASD per moure’t. Espai activa l’impuls. Recull els 12 encàrrecs i torna a l’estació verda.',action:'Impuls',objective:'Tres barris, 12 encàrrecs per barri'},
 cross:{name:'Bike Cross',genre:'Cruïlles urbanes',icon:'🚦',color:'#ffd373',desc:'Creua els carrers, espera el verd i arriba als refugis amb seguretat.',how:'Fletxes o WASD per moure’t. Espai activa un timbre que alenta els vehicles propers. Passa el semàfor quan és verd.',action:'Timbre',objective:'Tres cruïlles amb trànsit creixent'},
 horizon:{name:'Pedal Horizon',genre:'Carretera panoràmica',icon:'🌅',color:'#ffad92',desc:'Tria destinació, avança pel litoral o la muntanya i supera els rivals.',how:'↑ accelera, ↓ frena, ← → gira. Espai canvia la marxa. A cada bifurcació tria el carril de la ruta.',action:'Marxa',objective:'Completa 2,4 km i guanya medalles'},
 tower:{name:'Bike Tower',genre:'Plataformes verticals',icon:'🏗️',color:'#b3b9ff',desc:'Salta entre plataformes suspeses, cerca eines i puja fins al terrat.',how:'← →: mou-te. Espai o ↑: salt quan tens les rodes a terra. Les plataformes brillants es mouen.',action:'Salt',objective:'Arriba al terrat amb 12 plataformes'},
 polo:{name:'Bike Polo Arena',genre:'Esport 2 contra 2',icon:'🏑',color:'#83efc4',desc:'Fes equip amb un company, recupera la pilota, passa i marca gols.',how:'Fletxes per moure la bici. A prop de la pilota, Espai la colpeja en la direcció de la bici; apunta cap a porteria.',action:'Colpeja',objective:'Guanya el partit de 75 segons'},
 duel:{name:'BMX Duel',genre:'Acrobàcies cara a cara',icon:'⚡',color:'#ffcc6b',desc:'Supera un rival en un concurs de trucs, precisió i equilibri.',how:'← → mouen la bici, ↑ accelera, ↓ frena. Espai salta. Prem esquerra o dreta mentre ets a l’aire per girar i aterra centrat.',action:'Salt / truc',objective:'Guanya el duel en 45 segons'},
 cosmic:{name:'Cosmic Pedal Evolution',genre:'Expedició orbital',icon:'🪐',color:'#85d7ff',desc:'Travessa tres sectors, rescata satèl·lits i protegeix l’estació amb polsos d’energia.',how:'Fletxes mouen la bici orbital. Espai emet un pols. Recull energia turquesa i evita drons vermells; rescata balises.',action:'Pols',objective:'Rescata 12 balises i derrota el guardià orbital'},
 gravity:{name:'Gravity Bike',genre:'Física espacial',icon:'☄️',color:'#bfe0ff',desc:'Navega per l’espai amb inèrcia, recupera peces i torna a la base.',how:'Fletxes acceleren en quatre direccions. Espai frena la inèrcia. Recull 10 peces i torna al cercle de la base.',action:'Frena',objective:'Recull 10 peces i torna a casa'},
 blocks:{name:'Pedal Blocks Evolution',genre:'Enginyeria ciclista',icon:'🧱',color:'#ffae6e',desc:'Repara una xarxa ciclista col·locant trams de carril per connectar les estacions.',how:'Fletxes desplacen el cursor. Espai gira el tram de carril. Connecta la sortida blava amb l’arribada verda. Toca una casella per seleccionar-la.',action:'Gira',objective:'Connecta tres xarxes de carrils'},
 beat:{name:'Pedal Beat Festival',genre:'Ritme sobre rodes',icon:'🎵',color:'#f7a1df',desc:'Entra a la pista, pedala al ritme i encadena salts precisos.',how:'← → canvia de carril. Espai quan les notes arribin a la línia brillant. ↑ o ↓ també poden marcar el ritme.',action:'Pedala',objective:'Aconsegueix precisió en 40 notes'}
};
function rnd(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function range(s,l,h){return l+rnd(s)*(h-l)}
function base(id,seed){return {id,seed:seed>>>0,t:0,status:'play',score:0,life:3,level:1,notice:'',noticeTime:0,events:[],cool:0,inv:0}}
function tell(s,msg,type='good'){s.notice=msg;s.noticeTime=1.6;s.events.push(type);if(s.events.length>24)s.events.shift()}
function fail(s,txt='Impacte'){if(s.inv>0)return;s.life--;s.inv=1.4;tell(s,txt+' · −1 vida','bad');if(s.life<=0)s.status='over'}
function win(s){s.status='win';s.score+=300;tell(s,'Repte completat!')}
function bike(s,x,y){return {x,y,vx:0,vy:0,angle:0}}
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
function moveRect(p,input,dt,speed,minX=25,maxX=W-25,minY=25,maxY=H-25){
 let dx=Number(!!input.right)-Number(!!input.left),dy=Number(!!input.down)-Number(!!input.up),m=Math.hypot(dx,dy)||1;
 p.x=clamp(p.x+dx/m*speed*dt,minX,maxX);p.y=clamp(p.y+dy/m*speed*dt,minY,maxY);if(dx||dy)p.angle=Math.atan2(dy,dx)+Math.PI/2
}
const MX=13,MY=7,CELL=66,OX=51,OY=42;
function cellPoint(x,y){return {x:OX+CELL*(x+.5),y:OY+CELL*(y+.5)}}
function mazeOpen(s,x,y){return x>=0&&x<MX&&y>=0&&y<MY&&!s.walls.some(w=>w.x===x&&w.y===y)}
function mazeCell(p){return {x:Math.floor((p.x-OX)/CELL),y:Math.floor((p.y-OY)/CELL)}}
function mazeLevel(s){s.walls=[];for(let y=1;y<MY-1;y++)for(let x=1;x<MX-1;x++)if(x%2===1&&y%2===1&&(x+y+s.level)%4!==0)s.walls.push({x,y});
 const open=[];for(let y=0;y<MY;y++)for(let x=0;x<MX;x++)if(mazeOpen(s,x,y)&&!(x===0&&y===0))open.push({x,y});
 s.items=[];for(let n=0;n<12;n++){const i=Math.floor(rnd(s)*open.length),q=open.splice(i,1)[0];s.items.push({...cellPoint(q.x,q.y),taken:false})}
 s.p=bike(s,...Object.values(cellPoint(0,0)));s.home=cellPoint(0,0);s.rivals=[{...cellPoint(12,6),tx:12,ty:6},{...cellPoint(12,0),tx:12,ty:0}];s.collected=0;s.boost=0;s.moveWait=0;s.mazeTarget=null;
}
function crossLevel(s){s.p=bike(s,480,497);s.crossed=0;s.cars=[];for(let lane=0;lane<5;lane++)for(let col=0;col<3;col++)s.cars.push({x:(col*350+lane*103)%W,y:103+lane*79,dir:lane%2?1:-1,speed:105+lane*14+s.level*24,w:90+(lane%2)*27});s.signal=0;s.horn=0;s.wait=0}
const lanes=[-.74,0,.74];
function horizonInit(s){Object.assign(s,{d:0,length:2400,x:0,speed:35,gear:1,route:0,nextFork:800,choices:[],boost:0,energy:100,passes:0,objects:[],rivals:[{d:35,x:-.64,speed:67},{d:75,x:.65,speed:70},{d:105,x:0,speed:64}]});
 for(let i=0;i<31;i++)s.objects.push({d:140+i*70,x:lanes[Math.floor(rnd(s)*3)],kind:i%5===0?'boost':i%6===0?'roadwork':'rider',done:false});
}
function towerInit(s){s.p=bike(s,110,480);s.p.vy=0;s.platforms=[];for(let i=0;i<13;i++){const x=i===0?55:clamp(85+(i%2?310:60)+Math.sin(i*1.7)*95,30,710);s.platforms.push({x,y:500-i*105,w:i===0?240:195,dx:i%3===0&&i>0?45:0,base:x,tool:i>0,taken:false})}s.camera=0;s.ground=true;s.high=0;s.checkpoint=0;s.tools=0}
function poloInit(s){s.p=bike(s,210,270);s.p.angle=Math.PI/2;s.ally=bike(s,275,120);s.enemies=[bike(s,740,150),bike(s,780,385)];s.ball={x:480,y:270,vx:0,vy:0};s.for=0;s.against=0;s.remaining=75;s.lastKick=0}
function duelInit(s){Object.assign(s,{x:170,speed:110,y:0,vy:0,angle:0,turn:0,air:false,stamina:100,tricks:0,opponent:0,remaining:45,nextAI:2,ramps:[190,445,695]});}
function cosmicInit(s){s.effects=[];s.p=bike(s,480,455);s.energy=100;s.objects=[];s.pulses=[];s.rescued=0;s.sector=1;s.spawn=.25;s.since=0;s.boss=0}
function gravityInit(s){s.p=bike(s,480,270);s.home={x:480,y:270};s.parts=[];for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=180+range(s,0,35);s.parts.push({x:480+Math.cos(a)*r*1.65,y:270+Math.sin(a)*r,taken:false})}s.rocks=[];for(let i=0;i<7;i++){s.rocks.push({x:range(s,20,940),y:range(s,20,520),vx:range(s,-36,36),vy:range(s,-35,35),r:range(s,19,33)})}s.collected=0;s.remaining=80}
const ROWS=5,COLS=7,BX=190,BY=50,BS=82;
function boardPoint(x,y){return {x:BX+x*BS+BS/2,y:BY+y*BS+BS/2}}
function rotateMask(m){return ((m<<1)&15)|(m>>3)}
function blockLevel(s){
 // A connected winding solution, plus independent optional shortcuts. Every tile can rotate.
 s.grid=Array.from({length:ROWS},()=>Array.from({length:COLS},()=>0));
 const paths=[[[0,2],[1,2],[1,1],[2,1],[3,1],[3,2],[4,2],[4,3],[5,3],[6,3],[6,2]],[[0,2],[0,1],[1,1],[2,1],[2,2],[3,2],[3,3],[4,3],[5,3],[5,2],[6,2]],[[0,2],[1,2],[1,3],[2,3],[2,2],[3,2],[3,1],[4,1],[5,1],[5,2],[6,2]]];const p=paths[(s.level-1)%3];
 for(let j=0;j<p.length-1;j++){const [x,y]=p[j],[nx,ny]=p[j+1],di=dirs.findIndex(([dx,dy])=>dx===nx-x&&dy===ny-y);s.grid[y][x]|=1<<di;s.grid[ny][nx]|=1<<((di+2)%4)}
 s.grid[2][0]|=8;s.grid[2][6]|=2;
 s.solution=s.grid.map(row=>row.slice());s.grid=s.grid.map(row=>row.map(mask=>{if(!mask)mask=rnd(s)<.5?5:3;const n=1+Math.floor(rnd(s)*3);for(let i=0;i<n;i++)mask=rotateMask(mask);return mask}));s.cx=0;s.cy=2;s.turns=0;s.connected=false;s.count=0;s.remaining=80;s.linked=[];
}
function connected(s){const todo=[[0,2]],seen=new Set();if(!(s.grid[2][0]&8))return {won:false,seen:[]};while(todo.length){const [x,y]=todo.pop(),key=x+','+y;if(seen.has(key))continue;seen.add(key);if(x===6&&y===2&&(s.grid[y][x]&2))return {won:true,seen:[...seen]};for(let i=0;i<4;i++){if(!(s.grid[y][x]&(1<<i)))continue;const nx=x+dirs[i][0],ny=y+dirs[i][1];if(nx>=0&&nx<COLS&&ny>=0&&ny<ROWS&&(s.grid[ny][nx]&(1<<((i+2)%4))))todo.push([nx,ny])}}return {won:false,seen:[...seen]}}
function beatInit(s){s.lane=1;s.notes=[];s.bpm=112;s.combo=0;s.bestCombo=0;s.hits=0;s.missed=0;s.nextSound=0;s.total=40;for(let i=0;i<40;i++)s.notes.push({t:2+i*60/s.bpm,lane:Math.floor(rnd(s)*3),done:false});s.remaining=s.notes.at(-1).t+1}
function create(id,seed=42){if(!G[id])id='maze';const s=base(id,seed);({maze:mazeLevel,cross:crossLevel,horizon:horizonInit,tower:towerInit,polo:poloInit,duel:duelInit,cosmic:cosmicInit,gravity:gravityInit,blocks:blockLevel,beat:beatInit})[id](s);return s}
function stepMaze(s,i,dt){s.boost=Math.max(0,s.boost-dt);const p=s.p,at=mazeCell(p);if(!s.mazeTarget){const dx=(i.right?1:0)-(i.left?1:0),dy=(i.down?1:0)-(i.up?1:0);const q={x:at.x+dx,y:at.y+(dx?0:dy)};if((dx||dy)&&mazeOpen(s,q.x,q.y)){s.mazeTarget=cellPoint(q.x,q.y);p.angle=Math.atan2(dy,dx)+Math.PI/2}}
 if(s.mazeTarget){const q=s.mazeTarget,d=distance(p,q),v=(s.boost?390:218)*dt;if(d<=v){p.x=q.x;p.y=q.y;s.mazeTarget=null}else{p.x+=(q.x-p.x)*v/d;p.y+=(q.y-p.y)*v/d}}
 for(const k of s.items)if(!k.taken&&distance(p,k)<24){k.taken=true;s.collected++;s.score+=50;tell(s,'Encàrrec +50')}
 for(const r of s.rivals){const target=cellPoint(r.tx,r.ty),d=distance(r,target);if(d<4){const options=dirs.map(([dx,dy])=>({x:r.tx+dx,y:r.ty+dy})).filter(q=>mazeOpen(s,q.x,q.y));options.sort((a,b)=>distance(cellPoint(a.x,a.y),p)-distance(cellPoint(b.x,b.y),p));const q=options[Math.floor(rnd(s)*Math.min(2,options.length))];if(q){r.tx=q.x;r.ty=q.y}}else{const v=Math.min(d,(70+s.level*15)*dt);r.x+=(target.x-r.x)*v/d;r.y+=(target.y-r.y)*v/d}if(distance(p,r)<23&&s.inv<=0){fail(s,'Rival');if(s.status==='play'){p.x=s.home.x;p.y=s.home.y;s.mazeTarget=null}}}
 if(s.collected===12&&distance(p,s.home)<25){s.score+=200;if(s.level===3)win(s);else{s.level++;mazeLevel(s);tell(s,'Nou barri!')}}
}
function stepCross(s,i,dt){s.signal=(s.t%8)<4.5?0:1;s.horn=Math.max(0,s.horn-dt);s.wait=Math.max(0,s.wait-dt);const p=s.p,old=p.y;moveRect(p,i,dt,177,25,935,30,510);
 // The gate blocks entry until green; crossing later remains allowed.
 if(s.signal&&old>449&&p.y<449){p.y=449;if(!s.wait){s.wait=1;tell(s,'Semàfor vermell: espera','bad')}}
 for(const c of s.cars){c.x+=c.dir*c.speed*dt*(s.horn>0&&Math.abs(c.y-p.y)<130?.35:1);if(c.x>W+100)c.x=-100;if(c.x< -100)c.x=W+100;if(Math.abs(p.x-c.x)<c.w/2+12&&Math.abs(p.y-c.y)<23&&s.inv<=0){fail(s,'Trànsit');if(s.status==='play'){p.x=480;p.y=497}}}
 if(p.y<48){s.score+=300;if(s.level===3)win(s);else{s.level++;crossLevel(s);tell(s,'Nova cruïlla!')}}
}
function curve(d,route){return Math.sin(d/130+route)*105+Math.sin(d/320)*64}
function stepHorizon(s,i,dt){s.x=clamp(s.x+((i.right?1:0)-(i.left?1:0))*dt*1.6,-.95,.95);const target=i.down?27:i.up?70+s.gear*11:52;s.speed+=(target+(s.boost>0?20:0)-s.speed)*Math.min(1,dt*1.8);s.boost=Math.max(0,s.boost-dt);const old=s.d;s.d=Math.min(s.length,s.d+s.speed*dt);s.energy=clamp(s.energy+(i.up?-2.3:2)*dt,0,100);if(s.energy<5)s.speed=Math.min(s.speed,70);
 if(s.d>=s.nextFork){s.route=s.x<0?1:2;s.choices.push(s.route);s.nextFork+=800;s.score+=150;tell(s,s.route===1?'Ruta costa':'Ruta muntanya')}
 for(const o of s.objects){if(o.done||old>o.d||s.d<o.d)continue;o.done=true;if(Math.abs(s.x-o.x)<.34){if(o.kind==='boost'){s.boost=2;s.score+=70;s.energy=100;tell(s,'Avituallament!')}else if(s.inv<=0){fail(s,'Contacte');s.speed=29}}else if(o.kind==='rider'){s.passes++;s.score+=35}}
 for(const r of s.rivals)r.d=Math.min(s.length,r.d+r.speed*dt);if(s.d>=s.length){s.place=1+s.rivals.filter(r=>r.d>=s.length).length;s.score+=Math.max(100,800-(s.place-1)*200);win(s)}
}
function stepTower(s,i,dt){const p=s.p;for(const f of s.platforms)if(f.dx)f.x=f.base+Math.sin(s.t*.7+f.y*.02)*f.dx;
 p.vx=((i.right?1:0)-(i.left?1:0))*235;p.x=clamp(p.x+p.vx*dt,18,W-18);const old=p.y;p.vy+=690*dt;p.y+=p.vy*dt;s.ground=false;
 if(p.vy>=0)for(let n=0;n<s.platforms.length;n++){const f=s.platforms[n];if(old<=f.y-17&&p.y>=f.y-17&&p.x>=f.x-10&&p.x<=f.x+f.w+10){p.y=f.y-17;p.vy=0;s.ground=true;s.high=Math.max(s.high,n);if(f.tool&&!f.taken){f.taken=true;s.tools++;s.score+=80;tell(s,'Eina recollida');}if(n%3===0)s.checkpoint=n;if(n===12)win(s);break}}
 s.camera=Math.min(s.camera,p.y-260);if(p.y>s.camera+H+95&&s.status==='play'){fail(s,'Caiguda');if(s.status==='play'){const f=s.platforms[s.checkpoint];p.x=f.x+f.w/2;p.y=f.y-18;p.vy=0;s.camera=Math.min(0,p.y-280);s.ground=true}}
}
function steer(p,target,speed,dt){const d=distance(p,target)||1;p.x=clamp(p.x+(target.x-p.x)*Math.min(d,speed*dt)/d,35,925);p.y=clamp(p.y+(target.y-p.y)*Math.min(d,speed*dt)/d,46,494);p.angle=Math.atan2(target.y-p.y,target.x-p.x)+Math.PI/2}
function kick(b,p,tx,ty,strength){const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy)||1;b.vx=dx/d*strength;b.vy=dy/d*strength;b.x=p.x+dx/d*27;b.y=p.y+dy/d*27}
function poloReset(s){s.ball={x:480,y:270,vx:0,vy:0};s.p.x=200;s.p.y=270;s.ally.x=280;s.ally.y=145;s.enemies[0].x=740;s.enemies[0].y=145;s.enemies[1].x=770;s.enemies[1].y=390;s.lastKick=.8}
function stepPolo(s,i,dt){s.remaining=Math.max(0,75-s.t);const b=s.ball,p=s.p;moveRect(p,i,dt,210,30,930,43,497);s.lastKick=Math.max(0,s.lastKick-dt);
 const chaser=distance(s.enemies[0],b)<distance(s.enemies[1],b)?0:1;steer(s.ally,b.x<500?{x:b.x+35,y:b.y-40}:{x:Math.min(820,b.x-100),y:clamp(b.y+95,65,470)},145,dt);
 for(let k=0;k<2;k++){const e=s.enemies[k];steer(e,k===chaser?b:{x:Math.max(600,b.x+60),y:k?395:150},120,dt);if(distance(e,b)<32&&s.lastKick<=0){kick(b,e,25,270,255);s.lastKick=.65}}
 if(distance(s.ally,b)<29&&s.lastKick<=0){kick(b,s.ally,940,270,315);s.lastKick=.7}
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.pow(.35,dt);b.vy*=Math.pow(.35,dt);if(b.y<40||b.y>500){b.y=clamp(b.y,40,500);b.vy*=-.8}
 if(b.x<22||b.x>938){if(b.y>190&&b.y<350){if(b.x>938){s.for++;s.score+=250;tell(s,'GOL!')}else{s.against++;tell(s,'Gol del rival','bad')}poloReset(s)}else{b.x=clamp(b.x,22,938);b.vx*=-.8}}
 if(!s.remaining){s.status=s.for>s.against?'win':'over';if(s.for>s.against)s.score+=300}
}
function stepDuel(s,i,dt){s.remaining=Math.max(0,45-s.t);s.speed=clamp(s.speed+((i.up?80:0)-(i.down?100:0)+(110-s.speed)*1.2)*dt,50,250);const dx=(i.right?1:0)-(i.left?1:0);s.x=clamp(s.x+dx*s.speed*dt,45,915);
 if(s.air){s.turn+=dx*dt*480;s.angle=s.turn;s.vy-=860*dt;s.y+=s.vy*dt;if(s.y<=0){s.air=false;s.y=0;const rotations=Math.abs(s.turn)/360,angle=Math.abs(((s.turn+180)%360+360)%360-180);if(angle<62){s.tricks++;s.score+=100+Math.round(rotations)*150;tell(s,'Aterratge net!')}else{fail(s,'Desequilibri');}s.turn=0;s.angle=0}}
 else s.stamina=clamp(s.stamina+11*dt,0,100);
 if(s.t>=s.nextAI){s.opponent+=75+Math.floor(rnd(s)*70);s.nextAI+=2.6}
 if(!s.remaining){s.status=s.score>s.opponent?'win':'over'}
}
function cosmicFX(s,type,x,y,color,size){if(!s.effects)s.effects=[];s.effects.push({type,x,y,color,size});if(s.effects.length>90)s.effects.shift();if(type==='burst'||type==='boss'||type==='spark')s.events.push(type)}
function stepCosmic(s,i,dt){moveRect(s.p,i,dt,235,30,930,40,510);s.energy=clamp(s.energy+9*dt,0,100);s.spawn-=dt;if(s.spawn<=0&&s.rescued<12){const kind=s.since%4===0?'beacon':s.since%7===0?'energy':'drone';s.objects.push({x:range(s,70,890),y:-35,kind,vy:range(s,70,115)+s.sector*20,phase:range(s,0,7),hp:kind==='drone'&&s.sector===3?2:1});s.since++;s.spawn=Math.max(.7,1.2-s.sector*.12)}
 for(const o of s.objects){o.y+=o.vy*dt;if(o.kind==='drone')o.x=clamp(o.x+Math.sin(s.t*3+o.phase)*36*dt,20,940);if(distance(o,s.p)<31){if(o.kind==='beacon'){o.dead=true;s.rescued++;s.score+=120;tell(s,'Balisa rescatada!')}else if(o.kind==='energy'){o.dead=true;s.energy=100;tell(s,'Bateria plena!')}else if(s.inv<=0){o.dead=true;cosmicFX(s,'burst',o.x,o.y,'#ff8a76',29);cosmicFX(s,'hit',s.p.x,s.p.y,'#ff668f',32);fail(s,'Dron') }}}
 for(const q of s.pulses){q.r+=440*dt;q.life-=dt;for(const o of s.objects)if(o.kind==='drone'&&!o.dead&&distance(q,o)<q.r&&distance(q,o)>q.r-35&&!q.hit.includes(o)){q.hit.push(o);o.hp--;if(o.hp<=0){o.dead=true;s.score+=45;cosmicFX(s,'burst',o.x,o.y,'#ff9b8a',29)}else cosmicFX(s,'spark',o.x,o.y,'#ffad90',13)}}
 s.pulses=s.pulses.filter(q=>q.life>0);s.objects=s.objects.filter(o=>!o.dead&&o.y<595);
 if(s.rescued>=12){
  if(!s.boss){s.boss=5;s.guardian={x:480,y:125,phase:0};s.objects=s.objects.filter(o=>o.kind!=='drone');s.energy=100;tell(s,'Guardià orbital! Apropa-t’hi i activa polsos')}
  const g=s.guardian;g.x=480+Math.sin(s.t*1.8)*250;g.y=130+Math.sin(s.t*.9)*38;
  for(const q of s.pulses)if(!q.bossHit&&distance(q,g)<q.r+40){q.bossHit=true;s.boss--;s.score+=80;tell(s,'Guardià: '+Math.max(0,s.boss)+'/5');if(s.boss<=0){cosmicFX(s,'boss',g.x,g.y,'#ff8c9e',72);s.guardian=null;win(s);break}else cosmicFX(s,'spark',g.x,g.y,'#fcb6bf',19)}
  if(s.status==='play'&&distance(g,s.p)<65&&s.inv<=0){cosmicFX(s,'hit',s.p.x,s.p.y,'#ff668f',32);fail(s,'Guardià')}
 }else{const n=1+Math.floor(s.rescued/4);if(n!==s.sector){s.sector=n;tell(s,'Sector '+n);s.energy=100}}
 if(s.t>135&&s.status==='play'){s.status='over';tell(s,'Fi de l’expedició','bad')}
}
function stepGravity(s,i,dt){const p=s.p;const dx=(i.right?1:0)-(i.left?1:0),dy=(i.down?1:0)-(i.up?1:0);p.vx=clamp((p.vx+dx*215*dt)*Math.pow(.88,dt),-300,300);p.vy=clamp((p.vy+dy*215*dt)*Math.pow(.88,dt),-300,300);p.x+=p.vx*dt;p.y+=p.vy*dt;if(dx||dy)p.angle=Math.atan2(dy,dx)+Math.PI/2;for(const k of ['x','y']){const max=k==='x'?W-20:H-20,vel=k==='x'?'vx':'vy';if(p[k]<20||p[k]>max){p[k]=clamp(p[k],20,max);p[vel]*=-.65}}
 for(const a of s.rocks){a.x+=a.vx*dt;a.y+=a.vy*dt;if(a.x<10||a.x>950)a.vx*=-1;if(a.y<10||a.y>530)a.vy*=-1;if(distance(p,a)<a.r+15&&s.inv<=0){fail(s,'Fragment');p.vx*=-.6;p.vy*=-.6}}
 for(const part of s.parts)if(!part.taken&&distance(part,p)<29){part.taken=true;s.collected++;s.score+=80;tell(s,'Peça recuperada')}
 s.remaining=Math.max(0,80-s.t);if(s.collected===10&&distance(p,s.home)<47&&Math.hypot(p.vx,p.vy)<90)win(s);else if(!s.remaining)s.status='over'
}
function stepBlocks(s,i,dt){s.remaining=Math.max(0,s.remaining-dt);if(!s.remaining)s.status='over';if(s.connected){s.cool-=dt;if(s.cool<=0){if(s.level===3)win(s);else{s.level++;blockLevel(s);tell(s,'Nova xarxa')}}}}
function beatPress(s){const q=s.notes.filter(n=>!n.done&&n.lane===s.lane).sort((a,b)=>Math.abs(s.t-a.t)-Math.abs(s.t-b.t))[0];if(!q||Math.abs(s.t-q.t)>.23){s.combo=0;tell(s,'Fora de ritme','bad');return false}q.done=true;s.hits++;s.combo++;s.bestCombo=Math.max(s.bestCombo,s.combo);const exact=Math.abs(s.t-q.t)<.09;s.score+=(exact?100:55)+Math.min(20,s.combo)*3;tell(s,exact?'Perfecte!':'Bon ritme!');return true}
function stepBeat(s,i,dt){s.remaining=Math.max(0,s.notes.at(-1).t+1-s.t);if(s.t>=s.nextSound){s.nextSound+=60/s.bpm;s.events.push('beat')}for(const n of s.notes)if(!n.done&&s.t>n.t+.25){n.done=true;s.missed++;s.combo=0;tell(s,'Nota perduda','bad')}if(!s.remaining){s.status=s.hits>=22?'win':'over';if(s.status==='win')s.score+=300}}
const S={maze:stepMaze,cross:stepCross,horizon:stepHorizon,tower:stepTower,polo:stepPolo,duel:stepDuel,cosmic:stepCosmic,gravity:stepGravity,blocks:stepBlocks,beat:stepBeat};
function step(s,i={},dt=1/60){if(s.status!=='play'||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);s.t+=dt;s.noticeTime=Math.max(0,s.noticeTime-dt);s.inv=Math.max(0,s.inv-dt);if(s.id!=='blocks')s.cool=Math.max(0,s.cool-dt);S[s.id](s,i,dt)}
function act(s,k){if(s.status!=='play')return false;
 if(s.id==='blocks'){if(s.connected)return false;if(k==='left'||k==='right'||k==='up'||k==='down'){s.cx=clamp(s.cx+(k==='right'?1:k==='left'?-1:0),0,COLS-1);s.cy=clamp(s.cy+(k==='down'?1:k==='up'?-1:0),0,ROWS-1);return true}if(k==='main'){s.grid[s.cy][s.cx]=rotateMask(s.grid[s.cy][s.cx]);s.turns++;const r=connected(s);s.linked=r.seen;if(r.won){s.connected=true;s.cool=1.2;s.score+=Math.max(250,1000-s.turns*12);tell(s,'Xarxa connectada!')}return true}return false}
 if(s.id==='beat'){if(k==='left'||k==='right'){s.lane=clamp(s.lane+(k==='right'?1:-1),0,2);return true}if(k==='main'||k==='up'||k==='down')return beatPress(s);return false}
 if(k!=='main'&&!(s.id==='tower'&&k==='up'))return false;
 if(s.id==='maze'&&s.cool<=0){s.boost=2;s.cool=6;return true}
 if(s.id==='cross'&&s.cool<=0){s.horn=1.2;s.cool=5;tell(s,'Timbre!');return true}
 if(s.id==='horizon'){s.gear=s.gear%3+1;tell(s,'Marxa '+s.gear);return true}
 if(s.id==='tower'&&s.ground){s.ground=false;s.p.vy=-470;return true}
 if(s.id==='polo'&&distance(s.p,s.ball)<55&&s.lastKick<=0){const p=s.p,a=p.angle-Math.PI/2;kick(s.ball,p,p.x+Math.cos(a)*150,p.y+Math.sin(a)*150,440);s.lastKick=.32;return true}
 if(s.id==='duel'&&!s.air&&s.stamina>=20){s.air=true;s.vy=s.ramps.some(r=>Math.abs(s.x-r)<50)?530:410;s.y=1;s.stamina-=20;s.turn=0;return true}
 if(s.id==='cosmic'&&s.energy>=22&&s.cool<=0){s.energy-=22;s.cool=.38;s.pulses.push({x:s.p.x,y:s.p.y,r:10,life:.47,hit:[]});return true}
 if(s.id==='gravity'&&s.cool<=0){s.p.vx*=.16;s.p.vy*=.16;s.cool=.65;return true}
 return false
}
function selectCell(s,x,y){if(s.id!=='blocks'||s.status!=='play')return false;const col=Math.floor((x-BX)/BS),row=Math.floor((y-BY)/BS);if(col<0||col>=COLS||row<0||row>=ROWS)return false;s.cx=col;s.cy=row;return true}
function stats(s){switch(s.id){
 case'maze':return ['BARRI',s.level+'/3','ENCÀRRECS',s.collected+'/12','VIDES',s.life];
 case'cross':return ['CRUÏLLA',s.level+'/3','SEMÀFOR',s.signal?'VERMELL':'VERD','VIDES',s.life];
 case'horizon':return ['DISTÀNCIA',Math.floor(s.d)+' m','MARXA',s.gear,'VIDES',s.life];
 case'tower':return ['ALTURA',s.high+'/12','EINES',s.tools,'VIDES',s.life];
 case'polo':return ['MARCADOR',s.for+' – '+s.against,'TEMPS',Math.ceil(s.remaining)+' s','RIVAL',s.against];
 case'duel':return ['RIVAL',s.opponent,'TEMPS',Math.ceil(s.remaining)+' s','ENERGIA',Math.floor(s.stamina)+'%'];
 case'cosmic':return ['SECTOR',s.sector+'/3',s.guardian?'GUARDIÀ':'BALISES',s.guardian?Math.max(0,s.boss)+'/5':s.rescued+'/12','ENERGIA',Math.floor(s.energy)+'% · '+s.life+'♥'];
 case'gravity':return ['PECES',s.collected+'/10','TEMPS',Math.ceil(s.remaining)+' s','VIDES',s.life];
 case'blocks':return ['XARXA',s.level+'/3','GIRS',s.turns,'TEMPS',Math.ceil(s.remaining)+' s'];
 case'beat':return ['ENCERTS',s.hits+'/40','COMBO','×'+s.combo,'TEMPS',Math.ceil(s.remaining)+' s'];
}}
return {W,H,G,cosmicFX,create,step,act,selectCell,stats,clamp,curve,distance,connected,rotateMask,boardPoint,cellPoint,MX,MY,CELL,OX,OY,ROWS,COLS,BX,BY,BS};
});
