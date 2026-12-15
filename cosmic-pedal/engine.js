/* Cosmic Pedal — original BiciPark arcade defense. No external assets or services. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CosmicPedal=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=720,H=640,MAX_LIVES=3,clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const DIFFICULTIES={easy:{name:'Entrenament',lives:4,enemy:.76,delay:1.35,recharge:3.3},normal:{name:'Arcade',lives:3,enemy:1,delay:1,recharge:2.1},expert:{name:'Expert',lives:2,enemy:1.23,delay:.76,recharge:1.7}};
const TYPES={
 scout:{hp:1,r:17,value:80,speed:24,color:'#6ee7f9'},
 guard:{hp:2,r:22,value:160,speed:19,color:'#bf93ff'},
 striker:{hp:1,r:18,value:120,speed:33,color:'#ffb55b'},
 boss:{hp:20,r:52,value:1000,speed:9,color:'#ff7fa5'}
};
function random(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function create(seed=1,difficulty='normal'){difficulty=DIFFICULTIES[difficulty]?difficulty:'normal';return {difficulty,dodgeCooldown:0,dodgeTime:0,dodgeDir:0,warning:null,seed:seed>>>0,status:'playing',wave:1,score:0,lives:DIFFICULTIES[difficulty].lives,charge:70,combo:0,comboTime:0,kills:0,shots:0,landed:0,time:0,waveTime:0,intermission:0,fireDelay:0,enemyDelay:2.5,boost:0,invuln:0,flash:0,pulseTime:0,player:{x:W/2,y:H-83,r:19,vx:0,vy:0},enemies:[],shotsFired:[],hazards:[],pickups:[],events:[],nextId:1}}
function emit(s,type,x,y,color,size){s.events.push({type,x,y,color,size});if(s.events.length>100)s.events.shift()}
function drone(s,type,x,y,i){const a=TYPES[type];return {id:s.nextId++,type,x,y,baseX:x,baseY:y,r:a.r,hp:a.hp,maxHp:a.hp,phase:i*.83,speed:a.speed,color:a.color}}
function spawn(s){
 s.enemies=[];s.hazards=[];s.shotsFired=[];s.waveTime=0;s.enemyDelay=1.9;s.warning=null;s.status='playing';
 if(s.wave%4===0){const b=drone(s,'boss',W/2,110,0);b.hp=b.maxHp=20+Math.floor(s.wave/4-1)*6;s.enemies.push(b);for(let i=0;i<4;i++)s.enemies.push(drone(s,'striker',118+i*161,218,i));}
 else {const n=Math.min(18,7+s.wave*2);for(let i=0;i<n;i++){const row=Math.floor(i/6),col=i%6;const total=Math.min(6,n-row*6),x=W/2+(col-(total-1)/2)*88,y=82+row*70+Math.abs(col-(total-1)/2)*13;const type=s.wave>=3&&i%5===0?'guard':s.wave>=2&&i%3===0?'striker':'scout';s.enemies.push(drone(s,type,x,y,i));}}
 emit(s,'wave',W/2,100,'#a7fcca');
}
function start(seed,difficulty){const s=create(seed,difficulty);spawn(s);return s}
const hit=(a,b,r=0)=>Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r+r;
function fire(s){if(s.fireDelay>0)return false;const p=s.player;const twin=s.boost>0;for(const dx of twin?[-15,15]:[0]){s.shotsFired.push({x:p.x+dx,y:p.y-20,vx:dx*1.8,vy:-590,r:4});s.shots++}s.fireDelay=twin?.12:.19;emit(s,'fire',p.x,p.y-19,'#aaffec');return true}
function pulse(s){if(s.status!=='playing'||s.charge<99.999||s.pulseTime>0)return false;s.charge=0;s.pulseTime=.75;s.invuln=Math.max(s.invuln,1.15);for(const b of s.hazards.slice(0,24))emit(s,'intercept',b.x,b.y,b.color||'#96e9ff',10);s.hazards=[];emit(s,'pulse',s.player.x,s.player.y,'#a1fdf3');return true}
function damage(s){if(s.status!=='playing'||s.invuln>0)return false;s.lives--;s.combo=0;s.comboTime=0;s.invuln=2;s.flash=.28;emit(s,'hit',s.player.x,s.player.y,'#ff668f');if(s.lives<=0){s.lives=0;s.status='gameover';emit(s,'end',s.player.x,s.player.y,'#ff668f',52)}return true}
function kill(s,e){s.combo=Math.min(12,s.combo+1);s.comboTime=2.7;s.score+=Math.round(TYPES[e.type].value*(1+(s.combo-1)*.1));s.kills++;s.charge=clamp(s.charge+7,0,100);emit(s,e.type==='boss'?'boss':'burst',e.x,e.y,e.color,e.type==='boss'?76:e.r*1.35);
 if(s.kills%5===0){const type=['twin','energy','repair'][Math.floor(s.kills/5-1)%3];s.pickups.push({x:e.x,y:e.y,type,r:13,vy:102});}
}
function collect(s,p){if(p.type==='twin')s.boost=10;else if(p.type==='repair')s.lives=Math.min(DIFFICULTIES[s.difficulty].lives,s.lives+1);else s.charge=100;s.score+=50;emit(s,'pickup',p.x,p.y,'#ffe08a')}
function movePickups(s,dt){for(const b of s.pickups){b.y+=b.vy*dt;if(hit(b,s.player,6)){b.dead=true;collect(s,b)}}s.pickups=s.pickups.filter(b=>!b.dead&&b.y<H+30);}
function enemyFire(s,e){const p=s.player,dx=p.x-e.x,dy=p.y-e.y,l=Math.hypot(dx,dy)||1,speed=Math.min(360,(163+s.wave*11)*DIFFICULTIES[s.difficulty].enemy);const spread=e.type==='boss'?[-.27,0,.27]:[0];for(const a of spread){const angle=Math.atan2(dy,dx)+a;s.hazards.push({x:e.x,y:e.y+e.r*.6,vx:Math.cos(angle)*speed,vy:Math.max(65,Math.sin(angle)*speed),r:e.type==='boss'?6:5,color:e.color})}emit(s,'enemyfire',e.x,e.y,e.color)}
function step(s,input={},dt=1/60){
 if(s.status==='gameover'||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);s.time+=dt;
 s.invuln=Math.max(0,s.invuln-dt);s.flash=Math.max(0,s.flash-dt);s.pulseTime=Math.max(0,s.pulseTime-dt);s.boost=Math.max(0,s.boost-dt);s.fireDelay=Math.max(0,s.fireDelay-dt);s.comboTime=Math.max(0,s.comboTime-dt);if(!s.comboTime)s.combo=0;s.charge=Math.min(100,s.charge+dt*DIFFICULTIES[s.difficulty].recharge);s.dodgeCooldown=Math.max(0,s.dodgeCooldown-dt);s.dodgeTime=Math.max(0,s.dodgeTime-dt);
 const p=s.player;let dx=(input.right?1:0)-(input.left?1:0),dy=(input.down?1:0)-(input.up?1:0);
 if(Number.isFinite(input.targetX)&&Number.isFinite(input.targetY)){dx=clamp((input.targetX-p.x)/35,-1,1);dy=clamp((input.targetY-p.y)/35,-1,1);}
 const mag=Math.max(1,Math.hypot(dx,dy));if(input.dodge&&s.status==='playing'&&s.dodgeCooldown<=0){s.dodgeDir=dx<0?-1:dx>0?1:p.x>W/2?-1:1;s.dodgeTime=.23;s.dodgeCooldown=3.5;s.invuln=Math.max(s.invuln,.35);emit(s,'dodge',p.x,p.y,'#9fffe3')}p.vx=s.dodgeTime>0?s.dodgeDir*690:dx/mag*330;p.vy=dy/mag*240;p.x=clamp(p.x+p.vx*dt,27,W-27);p.y=clamp(p.y+p.vy*dt,H-191,H-32);
 if(s.status==='intermission'){movePickups(s,dt);s.intermission-=dt;if(s.intermission<=0){s.wave++;spawn(s)}return}
 s.waveTime+=dt;if(input.fire)fire(s);if(input.pulse)pulse(s);
 for(const e of s.enemies){
  const fast=(1+Math.min(10,s.wave-1)*.07)*DIFFICULTIES[s.difficulty].enemy;
  if(e.type==='boss'){e.x=W/2+Math.sin(s.waveTime*.65)*235;e.y=110+Math.sin(s.waveTime*1.1)*23+Math.min(130,s.waveTime*2)}
  else {const swing=e.type==='striker'?63:34;const dive=e.type==='striker'?Math.pow(Math.max(0,Math.sin(s.waveTime*.65+e.phase)),4)*72:0;e.x=clamp(e.baseX+Math.sin(s.waveTime*(e.type==='striker'?1.65:.9)+e.phase)*swing,25,W-25);e.y=e.baseY+s.waveTime*e.speed*.34*fast+dive;}
 }
 s.enemyDelay-=dt;if(s.enemyDelay<=.45&&!s.warning&&s.enemies.length){const visible=s.enemies.filter(e=>e.y>35&&e.y<H-150),boss=visible.find(e=>e.type==='boss');const active=boss&&random(s)<.55?boss:visible[Math.floor(random(s)*visible.length)];if(active)s.warning={id:active.id};}
 if(s.enemyDelay<=0){const active=s.enemies.find(e=>e.hp>0&&e.id===s.warning?.id);if(active)enemyFire(s,active);s.warning=null;s.enemyDelay=Math.max(.48,1.35-s.wave*.065)*(.75+random(s)*.5)*DIFFICULTIES[s.difficulty].delay;}
 for(const b of s.shotsFired){b.x+=b.vx*dt;b.y+=b.vy*dt;for(const e of s.enemies){if(e.hp>0&&!b.dead&&hit(b,e)){b.dead=true;e.hp--;s.landed++;if(e.hp===0)kill(s,e);else emit(s,'spark',b.x,b.y,e.color,e.type==='boss'?18:12);break}}}
 s.shotsFired=s.shotsFired.filter(b=>!b.dead&&b.y> -30&&b.x> -20&&b.x<W+20);
 for(const b of s.hazards){b.x+=b.vx*dt;b.y+=b.vy*dt;if(hit(b,p)){b.dead=true;damage(s)}}
 s.hazards=s.hazards.filter(b=>!b.dead&&b.y<H+30&&b.x>-40&&b.x<W+40);
 for(const e of s.enemies){if(e.hp>0&&(hit(e,p)||e.y>H-15)){e.hp=0;damage(s);emit(s,e.type==='boss'?'boss':'burst',e.x,e.y,e.color,e.type==='boss'?76:e.r*1.35)}}
 s.enemies=s.enemies.filter(e=>e.hp>0);
 movePickups(s,dt);
 if(!s.enemies.length&&s.status==='playing'){s.status='intermission';s.intermission=2.1;s.score+=s.wave*150;s.hazards=[];s.shotsFired=[];emit(s,'clear',W/2,H/2,'#c3f88f')}
}
return {W,H,TYPES,DIFFICULTIES,MAX_LIVES,start,step,pulse,damage,spawn,hit};
});
