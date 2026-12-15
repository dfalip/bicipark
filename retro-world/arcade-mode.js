/* Original arcade-inspired variants. All geometry, characters, routes, patterns and artwork are BiciPark creations. */
(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make(require('./engine.js'));else root.RetroArcadeMode=make(root.RetroWorld)})(typeof globalThis!=='undefined'?globalThis:this,function(B){
'use strict';
const {W,H,clamp,distance,MX,MY,CELL,OX,OY,cellPoint}=B,dirs=[[0,-1],[1,0],[0,1],[-1,0]];
const G=Object.fromEntries(Object.entries(B.G).map(([id,g])=>[id,{...g}]));
Object.assign(G.maze,{how:'Fletxes o WASD: dirigeix la bici pels passatges. Mantén el ritme i recull encàrrecs. Espai: turbo. Les estacions blaves aturen els rivals uns segons.',objective:'Recull 12 encàrrecs i torna al punt de partida en tres laberints diferents.'});
Object.assign(G.cross,{how:'Fletxes: fes passos curts entre els carrils. Espai: timbre. Vigila els vehicles i atura’t als refugis; passa pel semàfor verd.',objective:'Tres cruïlles, 35 segons per cruïlla.'});
Object.assign(G.horizon,{how:'↑ accelera, ↓ frena, ← → gira. Espai canvia de marxa. Arriba als punts de control abans que acabi el temps i escull la ruta.',objective:'Passa tres controls de temps en 2,4 km.'});
Object.assign(G.tower,{how:'← → mouen la bici. Espai o ↑ salta. Evita les caixes que recorren plataformes i recull eines per obrir el terrat.',objective:'Puja 12 pisos i evita càrregues en moviment.'});
Object.assign(G.polo,{how:'Fletxes: mou la bici. Espai a prop de la pilota: xut fort; lluny de la pilota: turbo. El company també pot marcar.',objective:'Partit ràpid de 75 segons contra dos rivals.'});
Object.assign(G.duel,{how:'← → desplaça’t i gira a l’aire. ↑ accelera, ↓ frena, Espai salta. Encadena trucs nets a les rampes. Guanya cada mànega amb més punts que el rival.',objective:'Millor de tres mànegues de 15 segons.'});
Object.assign(G.cosmic,{action:'Dispara',how:'Fletxes: mou la bici per la zona de defensa. Espai: dispara un pols dirigit i una ona curta. Rescata balises i evita els projectils dels drons.',objective:'Tres onades d’atac, 12 balises i un guardià final.'});
Object.assign(G.gravity,{action:'Camp de recollida',how:'← → orienten la bici, ↑ propulsa, ↓ frena. Espai activa un camp que atrau peces i fragments petits. Conserva la inèrcia i torna a la base.',objective:'Recupera les 10 peces i atraca lentament.'});
Object.assign(G.blocks,{desc:'Recull càrrega que cau, gira grups de caixes i completa fileres per preparar enviaments en bici.',how:'← → mouen la càrrega, Espai gira, ↓ baixa i ↑ diposita. Completa sis fileres de paquets. Les peces són de dues o tres caixes.',action:'Gira',objective:'Omple sis fileres de càrrega abans que s’ompli el magatzem.'});
Object.assign(G.beat,{how:'Prem ← ↑ ↓ → quan la nota del seu carril arribi a la línia. Espai marca qualsevol nota propera amb una recompensa menor. Activa el so per seguir la música de la pista.',objective:'40 notes en tres canvis de ritme, amb puntuació per precisió.'});
function rand(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function msg(s,m,type='good'){s.notice=m;s.noticeTime=1.25;s.events.push(type);if(s.events.length>30)s.events.shift()}
function hurt(s,m){if(s.inv>0||s.status!=='play')return false;s.life--;s.inv=1.5;msg(s,m+' · −1 vida','bad');if(s.life<=0)s.status='over';return true}
function win(s){if(s.status==='play'){s.status='win';s.score+=300;msg(s,'Repte completat!')}}
function timer(s,dt){s.t+=dt;s.cool=Math.max(0,s.cool-dt);s.inv=Math.max(0,s.inv-dt);s.noticeTime=Math.max(0,s.noticeTime-dt)}
const getCell=p=>({x:Math.floor((p.x-OX)/CELL),y:Math.floor((p.y-OY)/CELL)});
function mazeSetup(s){
 // Build a new, fully navigable maze each district. Original asymmetric layout, with intermittent shortcut streets.
 const open=new Set(['0,0']),stack=[[0,0]];
 while(stack.length){const [x,y]=stack.at(-1);const options=dirs.map(([dx,dy])=>[x+dx*2,y+dy*2,dx,dy]).filter(([a,b])=>a>=0&&a<MX&&b>=0&&b<MY&&!open.has(a+','+b));if(!options.length){stack.pop();continue}const [a,b,dx,dy]=options[Math.floor(rand(s)*options.length)];open.add((x+dx)+','+(y+dy));open.add(a+','+b);stack.push([a,b])}
 for(let i=0;i<14;i++){const x=Math.floor(rand(s)*MX),y=Math.floor(rand(s)*MY);if((x%2===0)!==(y%2===0))open.add(x+','+y)}
 s.walls=[];const available=[];for(let y=0;y<MY;y++)for(let x=0;x<MX;x++)if(!open.has(x+','+y))s.walls.push({x,y});else if(x||y)available.push([x,y]);
 s.open=open;s.home=cellPoint(0,0);s.p={...s.home,angle:0};s.items=[];s.chargers=[];
 for(let i=0;i<14;i++){const k=Math.floor(rand(s)*available.length),[x,y]=available.splice(k,1)[0];(i<12?s.items:s.chargers).push({...cellPoint(x,y),taken:false})}
 s.rivals=[{...cellPoint(12,6),tx:12,ty:6,color:'#ff916d'},{...cellPoint(12,0),tx:12,ty:0,color:'#be98fc'}];if(s.level===3)s.rivals.push({...cellPoint(0,6),tx:0,ty:6,color:'#82d8ee'});
 s.mazeTarget=null;s.dir=null;s.queued=null;s.collected=0;s.boost=0;s.freeze=0;s.cool=0;s.inv=1.4;
}
function valid(s,x,y){return s.open.has(x+','+y)}
function pathNext(s,start,goal){const queue=[{...start,first:null}],seen=new Set([start.x+','+start.y]);for(let qi=0;qi<queue.length;qi++){const a=queue[qi];if(a.x===goal.x&&a.y===goal.y)return a.first;for(const [dx,dy] of dirs){const x=a.x+dx,y=a.y+dy,key=x+','+y;if(valid(s,x,y)&&!seen.has(key)){seen.add(key);queue.push({x,y,first:a.first||{x,y}})}}}return null}
function inputDir(i){if(i.left)return 3;if(i.right)return 1;if(i.up)return 0;if(i.down)return 2;return null}
function mazeStep(s,i,dt){const pressed=inputDir(i);if(pressed!==null)s.queued=pressed;s.freeze=Math.max(0,s.freeze-dt);s.boost=Math.max(0,s.boost-dt);const at=getCell(s.p);
 if(!s.mazeTarget){for(const k of [s.queued,s.dir]){if(k===null)continue;const [dx,dy]=dirs[k],x=at.x+dx,y=at.y+dy;if(valid(s,x,y)){s.dir=k;s.mazeTarget=cellPoint(x,y);s.p.angle=k*Math.PI/2;break}}}
 if(s.mazeTarget){const q=s.mazeTarget,d=distance(s.p,q),v=(s.boost>0?370:253)*dt;if(d<=v){s.p.x=q.x;s.p.y=q.y;s.mazeTarget=null}else{s.p.x+=(q.x-s.p.x)*v/d;s.p.y+=(q.y-s.p.y)*v/d}}
 for(const a of s.items)if(!a.taken&&distance(a,s.p)<20){a.taken=true;s.collected++;s.score+=50;s.events.push('tick')}
 for(const a of s.chargers)if(!a.taken&&distance(a,s.p)<23){a.taken=true;s.freeze=4;s.score+=100;msg(s,'Estació activada! Rivals aturats')}
 for(const r of s.rivals){if(s.freeze>0)continue;const target=cellPoint(r.tx,r.ty),d=distance(r,target);if(d<3){const next=pathNext(s,{x:r.tx,y:r.ty},getCell(s.p));if(next){r.tx=next.x;r.ty=next.y}}else{const v=Math.min(d,(97+s.level*11)*dt);r.x+=(target.x-r.x)*v/d;r.y+=(target.y-r.y)*v/d}if(distance(r,s.p)<22&&hurt(s,'Rival')){s.p={...s.home,angle:0};s.mazeTarget=null;s.dir=null;s.queued=null}}
 if(s.collected>=12&&distance(s.p,s.home)<25){s.score+=250;if(s.level===3)win(s);else{s.level++;mazeSetup(s);msg(s,'Següent barri!')}}
}
const CROSS_Y=[497,449,419,379,340,300,261,221,182,142,103,63,31];
function crossSetup(s){const t=B.create('cross',s.seed);s.p={...t.p};s.cars=t.cars.map(c=>({...c,speed:c.speed+(s.level-1)*18}));s.cy=0;s.cx=8;s.hop=null;s.hopWait=0;s.crossTime=35;s.horn=0;s.signal=0;s.refuge=false;s.wait=0}
function crossStep(s,i,dt){s.crossTime=Math.max(0,s.crossTime-dt);s.signal=s.t%7<4.3?0:1;s.horn=Math.max(0,s.horn-dt);s.hopWait=Math.max(0,s.hopWait-dt);s.wait=Math.max(0,s.wait-dt);
 if(!s.hop&&!s.hopWait){const dir=inputDir(i)??s.request;s.request=null;if(dir!==null&&dir!==undefined){const [dx,dy]=dirs[dir],cy=clamp(s.cy-dy,0,12),cx=clamp(s.cx+dx,0,16);if(s.signal&&s.cy===0&&cy===1){if(!s.wait){s.wait=.7;msg(s,'Espera el verd','bad')}}else if(cx!==s.cx||cy!==s.cy){s.hop={x:cx*54+48,y:CROSS_Y[cy]};s.cx=cx;s.cy=cy;s.p.angle=dir*Math.PI/2;s.hopWait=.12}}}
 if(s.hop){const d=distance(s.p,s.hop),v=520*dt;if(d<=v){s.p.x=s.hop.x;s.p.y=s.hop.y;s.hop=null;if(s.cy===7&&!s.refuge){s.refuge=true;s.score+=75;msg(s,'Refugi segur +75')}}else{s.p.x+=(s.hop.x-s.p.x)*v/d;s.p.y+=(s.hop.y-s.p.y)*v/d}}
 for(const c of s.cars){c.x+=c.dir*c.speed*dt*(s.horn>0&&Math.abs(c.y-s.p.y)<130?.35:1);if(c.x>W+100)c.x=-100;if(c.x< -100)c.x=W+100;if(Math.abs(s.p.x-c.x)<c.w/2+10&&Math.abs(s.p.y-c.y)<22&&hurt(s,'Trànsit')){s.cy=0;s.cx=8;s.p.x=480;s.p.y=497;s.hop=null;s.refuge=false}}
 if(!s.crossTime){if(hurt(s,'Temps esgotat'))crossSetup(s);return}
 if(s.cy===12&&!s.hop){s.score+=350+Math.ceil(s.crossTime)*5;if(s.level===3)win(s);else{s.level++;crossSetup(s);msg(s,'Cruïlla superada!')}}
}
function horizonStep(s,i,dt){const old=s.d,oldFork=s.nextFork;
 // Higher closing speeds, progressive checkpoints, and a small steering drift in strong bends.
 const n={...i};B.step(s,n,dt);if(s.status!=='play')return;s.sprintTime-=dt;
 const add=(i.up?25+s.gear*4:9)*(i.down?0:1);s.d=Math.min(s.length,s.d+add*dt);s.speed=clamp(s.speed+add*dt*.5,20,160);
 // Process any object or fork crossed by the additional arcade-speed travel in the next frame, not twice.
 if(s.nextFork===oldFork&&s.d>=oldFork){s.d=oldFork-.001}
 const nextObject=s.objects.find(o=>!o.done&&o.d>=old&&o.d<=s.d);if(nextObject)s.d=Math.min(s.d,nextObject.d-.001);
 if(s.nextFork!==oldFork){s.sprintTime=Math.min(28,s.sprintTime+15);s.score+=100;msg(s,'Control superat · +15 s')}
 if(s.sprintTime<=0){s.status='over';msg(s,'Temps esgotat','bad')}
}
function towerStep(s,i,dt){B.step(s,i,dt);if(s.status!=='play')return;for(const a of s.crates){const f=s.platforms[a.floor];a.x=f.x+f.w*(.12+.76*(.5+.5*Math.sin(s.t*a.speed+a.phase)));a.y=f.y-15;if(distance(s.p,a)<25&&hurt(s,'Caixa en moviment')){const p=s.platforms[s.checkpoint];s.p.x=p.x+p.w/2;s.p.y=p.y-18;s.p.vy=0;s.camera=Math.min(0,s.p.y-280);s.ground=true;break}}
}
function poloStep(s,i,dt){const old=s.for+s.against,x=s.p.x,y=s.p.y;B.step(s,i,dt);if(s.status!=='play')return;s.turbo=Math.max(0,s.turbo-dt);if(s.turbo>0){s.p.x=clamp(s.p.x+(s.p.x-x)*.55,35,925);s.p.y=clamp(s.p.y+(s.p.y-y)*.55,43,497)}s.charge=clamp(s.charge+12*dt,0,100);if(s.for+s.against>old)s.goalFlash=1.1;s.goalFlash=Math.max(0,s.goalFlash-dt)}
function duelStep(s,i,dt){const old=s.score;B.step(s,i,dt);if(s.status!=='play'&&s.t<44.99)return;const a=s.ai;const target=s.ramps[a.target%s.ramps.length];if(!a.air){a.x+=clamp(target-a.x,-155*dt,155*dt);if(Math.abs(target-a.x)<4&&s.t>=a.next){a.air=true;a.y=1;a.vy=480;a.angle=0;a.spin=rand(s)>.25?1:0}}
 else{a.y+=a.vy*dt;a.vy-=850*dt;a.angle+=a.spin*320*dt;if(a.y<=0){a.air=false;a.y=0;a.angle=0;a.target++;a.next=s.t+.4;const gain=75+a.spin*110;s.opponent+=gain;msg(s,'Rival +'+gain,'tick')}}
 if(s.score>old)s.combo=(s.combo||0)+1;const round=Math.min(3,1+Math.floor(s.t/15));if(round>s.round||s.t>=45&&!s.finalRound){if(s.score-s.roundScore>s.opponent-s.roundOpp)s.roundWins++;else if(s.score-s.roundScore<s.opponent-s.roundOpp)s.roundLosses++;s.roundScore=s.score;s.roundOpp=s.opponent;s.round=round;if(s.t>=45){s.finalRound=true;s.status=s.roundWins>s.roundLosses?'win':'over';if(s.status==='win')s.score+=300}else msg(s,'Mànega '+round+' · '+s.roundWins+'–'+s.roundLosses)}
}
function cosmicStep(s,i,dt){timer(s,dt);const p=s.p;let dx=Number(!!i.right)-Number(!!i.left),dy=Number(!!i.down)-Number(!!i.up);p.x=clamp(p.x+dx*305*dt,32,928);p.y=clamp(p.y+dy*210*dt,335,505);p.angle=0;s.energy=clamp(s.energy+18*dt,0,100);s.waveClock-=dt;s.beaconClock-=dt;s.fireClock-=dt;
 if(s.beaconClock<=0&&s.rescued<12){s.beaconClock=2.3;s.objects.push({kind:'beacon',x:65+rand(s)*830,y:-30,vy:142,phase:0,hp:1})}
 if(s.waveClock<=0&&s.rescued<12){s.waveClock=5.5;for(let k=0;k<6;k++)s.objects.push({kind:'drone',x:115+k*140,y:-48-(k%2)*28,vy:29+s.sector*8,phase:k*.65,hp:s.sector>1?2:1})}
 for(const o of s.objects){o.y+=o.vy*dt;if(o.kind==='drone')o.x=clamp(o.x+Math.sin(s.t*1.8+o.phase)*68*dt,25,935);if(distance(o,p)<28){o.dead=true;if(o.kind==='beacon'){s.rescued++;s.score+=120;msg(s,'Balisa rescatada!')}else{B.cosmicFX(s,'burst',o.x,o.y,'#ff9b8a',29);if(hurt(s,'Dron'))B.cosmicFX(s,'hit',p.x,p.y,'#ff668f',35)}}}
 if(s.fireClock<=0){s.fireClock=Math.max(.58,1.6-s.sector*.28);const dr=s.guardian||s.objects.find(o=>o.kind==='drone'&&o.y>15);if(dr)s.enemyShots.push({x:dr.x,y:dr.y+17,vx:s.guardian?(p.x-dr.x)*.32:0,vy:190+s.sector*24})}
 for(const q of s.enemyShots){q.x+=q.vx*dt;q.y+=q.vy*dt;if(distance(p,q)<19){q.dead=true;B.cosmicFX(s,'intercept',q.x,q.y,'#ff9b7f',12);if(hurt(s,'Projectil'))B.cosmicFX(s,'hit',p.x,p.y,'#ff668f',35)}}
 for(const b of s.bolts){b.y-=620*dt;if(s.guardian&&distance(b,s.guardian)<49){b.dead=true;s.boss--;s.score+=80;if(s.boss<=0){B.cosmicFX(s,'boss',s.guardian.x,s.guardian.y,'#ff8c9e',76);win(s);break}else{B.cosmicFX(s,'spark',b.x,b.y,'#ffb1be',18);msg(s,'Guardià '+s.boss+'/8')}}else{const o=s.objects.find(o=>o.kind==='drone'&&!o.dead&&distance(b,o)<25);if(o){b.dead=true;o.hp--;if(!o.hp){o.dead=true;s.score+=55;B.cosmicFX(s,'burst',o.x,o.y,'#ff9b8a',29)}else B.cosmicFX(s,'spark',b.x,b.y,'#ffb1be',12)}}}
 for(const q of s.pulses){q.r+=330*dt;q.life-=dt;for(const o of s.objects)if(o.kind==='drone'&&!o.dead&&distance(q,o)<q.r&&!q.hit.includes(o)){q.hit.push(o);o.hp--;if(o.hp<=0){o.dead=true;s.score+=55;B.cosmicFX(s,'burst',o.x,o.y,'#ff9b8a',29)}else B.cosmicFX(s,'spark',o.x,o.y,'#ffb1be',12)}}
 s.objects=s.objects.filter(o=>!o.dead&&o.y<580);s.enemyShots=s.enemyShots.filter(o=>!o.dead&&o.y<570&&o.x>-20&&o.x<980);s.bolts=s.bolts.filter(b=>!b.dead&&b.y> -20);s.pulses=s.pulses.filter(q=>q.life>0);
 if(s.rescued>=12&&!s.guardian){s.guardian={x:480,y:100};s.boss=8;s.objects=s.objects.filter(o=>o.kind!=='drone');s.energy=100;msg(s,'Guardià orbital!')}if(s.guardian&&s.boss>0){s.guardian.x=480+Math.sin(s.t*1.75)*310;s.guardian.y=100+Math.sin(s.t*.9)*20}
 const sector=Math.min(3,1+Math.floor(s.rescued/4));if(sector>s.sector){s.sector=sector;msg(s,'Sector '+sector)}if(s.t>115&&s.status==='play')s.status='over';
}
function gravityStep(s,i,dt){timer(s,dt);const p=s.p;p.angle+=(Number(!!i.right)-Number(!!i.left))*dt*4.1;const ax=Math.sin(p.angle),ay=-Math.cos(p.angle);if(i.up){p.vx+=ax*250*dt;p.vy+=ay*250*dt}if(i.down){p.vx*=Math.pow(.13,dt);p.vy*=Math.pow(.13,dt)}const mag=Math.hypot(p.vx,p.vy);if(mag>315){p.vx*=315/mag;p.vy*=315/mag}p.x=(p.x+p.vx*dt+W)%W;p.y=(p.y+p.vy*dt+H)%H;s.thrust=!!i.up;s.field=Math.max(0,s.field-dt);
 for(const a of s.rocks){a.x=(a.x+a.vx*dt+W)%W;a.y=(a.y+a.vy*dt+H)%H;if(distance(a,p)<a.r+14&&hurt(s,'Fragment')){p.vx*=-.4;p.vy*=-.4}}
 for(const part of s.parts){if(part.taken)continue;const d=distance(part,p);if(s.field>0&&d<145&&d>0){const m=Math.min(d,280*dt);part.x+=(p.x-part.x)*m/d;part.y+=(p.y-part.y)*m/d}if(distance(part,p)<26){part.taken=true;s.collected++;s.score+=80;msg(s,'Peça recuperada')}}
 s.remaining=Math.max(0,80-s.t);if(s.collected===10&&distance(p,s.home)<49&&mag<85)win(s);else if(!s.remaining)s.status='over';
}
const FW=8,FH=12,FS=39,FX=324,FY=35,SHAPES=[[[0,0],[1,0]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1]],[[0,0],[0,1],[1,0]]];
function cargoPiece(s){if(!s.bag?.length){s.bag=SHAPES.map((_,i)=>i);for(let i=s.bag.length-1;i>0;i--){const j=Math.floor(rand(s)*(i+1));[s.bag[i],s.bag[j]]=[s.bag[j],s.bag[i]]}}const shape=SHAPES[s.bag.pop()].map(a=>a.slice());return {x:3,y:0,shape,color:1+Math.floor(rand(s)*4)}}
function cargoFits(s,p){return p.shape.every(([a,b])=>{const x=p.x+a,y=p.y+b;return x>=0&&x<FW&&y>=0&&y<FH&&!s.cargo[y][x]})}
function cargoLand(s){const p=s.piece;for(const [x,y] of p.shape)s.cargo[p.y+y][p.x+x]=p.color;let cleared=0;for(let j=FH-1;j>=0;j--)if(s.cargo[j].every(Boolean)){s.cargo.splice(j,1);s.cargo.unshift(Array(FW).fill(0));cleared++;j++}if(cleared){s.shipments+=cleared;s.score+=cleared*180+cleared*cleared*50;msg(s,cleared+' enviaments preparats!')}else s.score+=10;if(s.shipments>=6){win(s);return} s.piece=s.nextPiece;s.nextPiece=cargoPiece(s);if(!cargoFits(s,s.piece))s.status='over';s.fall=0}
function cargoShift(s,dx,dy){const q={...s.piece,x:s.piece.x+dx,y:s.piece.y+dy};if(cargoFits(s,q)){s.piece=q;return true}return false}
function cargoStep(s,i,dt){timer(s,dt);s.fall+=dt;const rate=i.down?.08:Math.max(.19,.68-s.shipments*.065);if(s.fall>=rate){s.fall=0;if(!cargoShift(s,0,1))cargoLand(s)}if(s.t>150&&s.status==='play')s.status='over'}
const beats=['left','up','down','right'];
function beatStep(s,i,dt){timer(s,dt);s.remaining=Math.max(0,s.notes.at(-1).t+1-s.t);if(s.t>=s.nextSound){s.nextSound+=s.t<8?.54:s.t<16?.49:.43;s.events.push('beat')}for(const n of s.notes)if(!n.done&&s.t>n.t+.26){n.done=true;s.missed++;s.combo=0;msg(s,'Nota perduda','bad')}if(!s.remaining){if(s.hits>=22)win(s);else s.status='over'}}
function beatHit(s,k){const lane=beats.indexOf(k);const q=s.notes.filter(n=>!n.done&&(lane===-1||n.lane===lane)).sort((a,b)=>Math.abs(s.t-a.t)-Math.abs(s.t-b.t))[0];if(!q||Math.abs(s.t-q.t)>.24){s.combo=0;msg(s,'Fora de ritme','bad');return false}q.done=true;s.hits++;s.combo++;s.bestCombo=Math.max(s.bestCombo,s.combo);s.lane=q.lane;s.hitFlash=.15;s.score+=(lane===-1?35:Math.abs(s.t-q.t)<.085?100:60)+Math.min(20,s.combo)*3;msg(s,Math.abs(s.t-q.t)<.085?'Perfecte!':'Bon ritme!');return true}
function create(id,seed=42,arcade=true){const s=B.create(id,seed);if(!arcade)return s;s.arcade=true;
 switch(id){case'maze':mazeSetup(s);break;case'cross':crossSetup(s);break;case'horizon':s.sprintTime=21;break;
 case'tower':s.crates=s.platforms.slice(2,-1).map((f,i)=>({floor:i+2,x:f.x+f.w*.5,y:f.y-15,speed:1.15+i*.05,phase:i*1.1}));break;
 case'polo':s.turbo=0;s.charge=100;s.goalFlash=0;break;
 case'duel':s.round=1;s.roundWins=0;s.roundLosses=0;s.roundScore=0;s.roundOpp=0;s.nextAI=Infinity;s.ai={x:700,y:0,angle:0,air:false,target:2,next:.7};break;
 case'cosmic':s.bolts=[];s.enemyShots=[];s.waveClock=.5;s.beaconClock=.2;s.fireClock=1;break;
 case'gravity':s.field=0;s.thrust=false;s.p.angle=0;break;
 case'blocks':s.cargo=Array.from({length:FH},()=>Array(FW).fill(0));s.piece=cargoPiece(s);s.nextPiece=cargoPiece(s);s.shipments=0;s.fall=0;break;
 case'beat':s.notes=[];let t=2;for(let n=0;n<40;n++){s.notes.push({t,lane:Math.floor(rand(s)*4),done:false});t+=n<12?.54:n<26?.49:.43}s.remaining=t+1;s.lane=1;break;
 }return s}
function step(s,i={},dt=1/60){if(!s.arcade)return B.step(s,i,dt);if(s.status!=='play'||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.05);
 switch(s.id){case'maze':timer(s,dt);mazeStep(s,i,dt);break;case'cross':timer(s,dt);crossStep(s,i,dt);break;case'horizon':horizonStep(s,i,dt);break;case'tower':towerStep(s,i,dt);break;case'polo':poloStep(s,i,dt);break;case'duel':duelStep(s,i,dt);break;case'cosmic':cosmicStep(s,i,dt);break;case'gravity':gravityStep(s,i,dt);break;case'blocks':cargoStep(s,i,dt);break;case'beat':beatStep(s,i,dt);break;default:B.step(s,i,dt)}}
function act(s,k){if(!s.arcade)return B.act(s,k);if(s.status!=='play')return false;
 if(s.id==='maze'&&beats.includes(k)){s.queued={up:0,right:1,down:2,left:3}[k];return true}
 if(s.id==='cross'&&beats.includes(k)){s.request={up:0,right:1,down:2,left:3}[k];return true}
 if(s.id==='polo'&&k==='main'&&distance(s.p,s.ball)>=55&&s.charge>=30){s.charge-=30;s.turbo=1.2;msg(s,'Turbo!');return true}
 if(s.id==='cosmic'&&k==='main'&&s.energy>=9&&s.cool<=0){s.energy-=9;s.cool=.19;s.bolts.push({x:s.p.x,y:s.p.y-24});s.pulses.push({x:s.p.x,y:s.p.y,r:10,life:.16,hit:[]});return true}
 if(s.id==='gravity'&&k==='main'&&s.cool<=0){s.field=.85;s.cool=1.4;msg(s,'Camp de recollida');return true}
 if(s.id==='blocks'){if(k==='left'||k==='right')return cargoShift(s,k==='left'?-1:1,0);if(k==='down'){if(!cargoShift(s,0,1))cargoLand(s);return true}if(k==='up'){while(cargoShift(s,0,1)){}cargoLand(s);return true}if(k==='main'){let shape=s.piece.shape.map(([x,y])=>[-y,x]);const minX=Math.min(...shape.map(a=>a[0])),minY=Math.min(...shape.map(a=>a[1]));shape=shape.map(([x,y])=>[x-minX,y-minY]);for(const dx of [0,-1,1,-2,2]){const q={...s.piece,x:s.piece.x+dx,shape};if(cargoFits(s,q)){s.piece=q;return true}}return false}}
 if(s.id==='beat')return beatHit(s,k);
 return B.act(s,k)
}
function stats(s){if(!s.arcade)return B.stats(s);switch(s.id){case'cross':return ['CRUÏLLA',s.level+'/3','TEMPS',Math.ceil(s.crossTime)+' s','VIDES',s.life];case'horizon':return ['DISTÀNCIA',Math.floor(s.d)+' m','CONTROL',Math.ceil(Math.max(0,s.sprintTime))+' s','MARXA',s.gear];case'cosmic':return ['SECTOR',s.sector+'/3',s.guardian?'GUARDIÀ':'BALISES',s.guardian?Math.max(0,s.boss)+'/8':s.rescued+'/12','ENERGIA',Math.floor(s.energy)+'% · '+s.life+'♥'];case'blocks':return ['ENVIAMENTS',s.shipments+'/6','CÀRREGA',s.cargo.flat().filter(Boolean).length,'TEMPS',Math.ceil(Math.max(0,150-s.t))+' s'];case'duel':return ['MÀNEGUES',s.roundWins+'–'+s.roundLosses,'MÀNEGA',s.round+'/3','RIVAL',s.opponent];default:return B.stats(s)}}
return {...B,G,create,step,act,stats,selectCell:(s,x,y)=>s.arcade&&s.id==='blocks'?false:B.selectCell(s,x,y),FW,FH,FS,FX,FY,cargoFits};
});
