(() => {
'use strict';
const E=window.CosmicPedal,$=id=>document.getElementById(id),canvas=$('world'),c=canvas.getContext('2d'),W=E.W,H=E.H;
const A=window.BiciArcade,padController=A?.createController(navigator);let difficulty='normal',daily=false,dailyDay='',queuedDodge=false;const KEY='bicipark.cosmic-pedal.v1',keys=new Set(),held=new Map(),particles=[];let game=E.start(20261213),mode='ready',prior=0,drag=null,queuedPulse=false,sound=false,audio=null,visualTime=0,bannerTime=0,bannerText='',lastWave=0,best={score:0,wave:0},lastHud='',newRecord=false;
try{const raw=JSON.parse(localStorage.getItem(KEY)||'{}');best={score:Number.isFinite(raw.score)?Math.max(0,Math.floor(raw.score)):0,wave:Number.isFinite(raw.wave)?Math.max(0,Math.floor(raw.wave)):0}}catch{}
const dailyId=()=> 'cosmic:'+difficulty;const recordKey=()=>difficulty==='normal'?KEY:KEY+'.'+difficulty;function loadBest(){try{const raw=JSON.parse(localStorage.getItem(recordKey())||'{}');best=daily?{score:A?.dailyBest(localStorage,dailyId(),dailyDay)||0,wave:0}:{score:Math.max(0,Number(raw.score)||0),wave:Math.max(0,Number(raw.wave)||0)}}catch{best={score:0,wave:0}}}
const stars=Array.from({length:100},(_,i)=>({x:(i*91.391+43)%W,y:(i*57.31+13)%H,r:i%7===0?1.7:.7,s:4+i%6*3}));
const skyline=Array.from({length:17},(_,i)=>({x:i*47-8,w:30+i%4*5,h:28+(i*73%87),kind:i%3}));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const fx=window.BiciSpaceFX?.create(reduced);let ending=0;
const number=n=>String(Math.floor(n)).padStart(6,'0');
const line=(x1,y1,x2,y2,color,w=2)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
const ellipse=(x,y,rx,ry,fill,stroke,w=1)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
function poly(pts,fill,stroke,w=1){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}}
function round(x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.6;c.stroke()}}
function txt(t,x,y,color,size=14,align='center'){c.font='850 '+size+'px system-ui';c.fillStyle=color;c.textAlign=align;c.fillText(t,x,y)}
function background(t){
 const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#091a37');g.addColorStop(.43,'#172b59');g.addColorStop(.79,'#102744');g.addColorStop(1,'#07172a');c.fillStyle=g;c.fillRect(0,0,W,H);
 const neb=c.createRadialGradient(140,165,0,140,165,250);neb.addColorStop(0,'#7860b942');neb.addColorStop(1,'#7860b900');c.fillStyle=neb;c.fillRect(0,0,W,H);
 const neb2=c.createRadialGradient(535,390,0,535,390,245);neb2.addColorStop(0,'#369eae2d');neb2.addColorStop(1,'#369eae00');c.fillStyle=neb2;c.fillRect(0,0,W,H);
 for(const st of stars){const y=(st.y+(reduced?0:t*st.s))%H;ellipse(st.x,y,st.r,st.r,st.r>1?'#dceeffaa':'#bcd6ff60')}
 c.save();c.translate(570,100);c.rotate(-.27);const p=c.createRadialGradient(-32,-45,10,0,0,103);p.addColorStop(0,'#92c6d57d');p.addColorStop(.55,'#406c9b80');p.addColorStop(1,'#1a2c5aa0');ellipse(0,0,89,89,p,'#8bdce524',2);ellipse(0,4,125,23,null,'#b8e6f84d',7);ellipse(0,4,137,27,null,'#c4e5fb23',2);c.restore();
 const horizon=H-66;c.fillStyle='#0c1b30';c.fillRect(0,horizon,W,66);
 for(const b of skyline){c.fillStyle=b.kind===0?'#162d4a':'#14273f';c.fillRect(b.x,horizon-b.h,b.w,b.h);line(b.x,horizon-b.h,b.x+b.w,horizon-b.h,'#42657e88',2);for(let y=horizon-b.h+10;y<horizon-5;y+=12)for(let x=b.x+6;x<b.x+b.w-4;x+=10){c.fillStyle=(Math.floor(x+y)%3===0?'#8ae0bc67':'#385b776c');c.fillRect(x,y,4,5)}}
 line(0,horizon+2,W,horizon+2,'#5ad0df6b',2);
 c.save();c.globalAlpha=.23;for(let i=0;i<12;i++)line(W/2+(i-5.5)*42,horizon,W/2+(i-5.5)*119,H,'#48c9dc',1);for(let y=horizon+7;y<H;y+=(y-horizon)*.23+8)line(0,y,W,y,'#48c9dc',1);c.restore();
 line(18,H-191,W-18,H-191,'#78cbea20',1);txt('ZONA DE DEFENSA',18,H-198,'#a5d2ed65',9,'left');
}
function drone(e,t){
 c.save();c.translate(e.x,e.y);const boss=e.type==='boss',size=boss?1.95:e.r/18;c.scale(size,size);const col=e.color;
 c.shadowColor=col;c.shadowBlur=14;ellipse(0,7,17,9,col+'26');c.shadowBlur=0;
 // Wings and core are original orbital drone silhouettes, not classic alien sprites.
 if(boss){poly([[-28,-17],[-18,-30],[0,-23],[18,-30],[28,-17],[37,4],[24,19],[0,28],[-24,19],[-37,4]],'#75415d',col,2.2);poly([[-29,-8],[-18,5],[-27,17],[-4,10],[0,-14],[4,10],[27,17],[18,5],[29,-8]],'#df8d9b');ellipse(0,1,12,12,'#1d273e','#ffb2bf',2);ellipse(0,1,6,6,'#fff4be');for(const x of [-23,23])ellipse(x,4,4.5,4.5,'#ffdfbc');}
 else if(e.type==='guard'){poly([[-22,0],[-15,-17],[0,-12],[15,-17],[22,0],[14,15],[0,18],[-14,15]],'#4c477f',col,2);poly([[-12,-7],[0,-13],[12,-7],[8,10],[0,14],[-8,10]],'#7383b0',col,1);ellipse(0,0,6,7,'#f7c6ff');}
 else if(e.type==='striker'){poly([[-24,10],[-13,-4],[-5,-17],[0,-13],[5,-17],[13,-4],[24,10],[8,6],[0,19],[-8,6]],'#834b39',col,2);poly([[-10,1],[0,-7],[10,1],[0,11]],'#ffe4b1');}
 else{poly([[-22,3],[-17,-9],[-7,-6],[0,-16],[7,-6],[17,-9],[22,3],[13,12],[0,6],[-13,12]],'#27637a',col,2);ellipse(0,-1,7,7,'#a2f4f7','#e0ffff',1);line(-16,4,-9,5,'#a2f4f7',2);line(16,4,9,5,'#a2f4f7',2);}
 ellipse(0,18,6,3,col+'55');c.restore();
 if(e.maxHp>1){const w=boss?114:44,y=e.y-e.r-(boss?15:8);round(e.x-w/2,y,w,4,2,'#182a45');round(e.x-w/2,y,w*e.hp/e.maxHp,4,2,col)}
}
function bike(p,t,invuln){
 c.save();c.translate(p.x,p.y);c.rotate(clamp(p.vx/330,-1,1)*.08);
 if(invuln>0&&Math.sin(t*24)<0)c.globalAlpha=.55;
 const glow=c.createRadialGradient(0,17,4,0,17,45);glow.addColorStop(0,'#69f5d070');glow.addColorStop(1,'#51d9d000');ellipse(0,17,45,24,glow);
 // A compact, two-wheel hover-cycle with visible illuminated rims and a helmeted courier.
 for(const x of [-25,25]){ellipse(x,9,15,15,'#081c31','#6c91af',3.5);ellipse(x,9,11,11,null,'#74f5cf',2);for(let j=0;j<5;j++){const a=j*Math.PI*2/5+t*3;line(x,9,x+10*Math.cos(a),9+10*Math.sin(a),'#80b4c5',1)}ellipse(x,9,3,3,'#e7ffee')}
 poly([[-28,6],[-9,-10],[19,-10],[28,6],[9,13],[-10,12]],'#294a69','#87eec9',2);
 line(-25,9,-9,-9,'#feaf55',4);line(-9,-9,0,10,'#f5c179',4);line(0,10,19,-9,'#f5c179',4);line(19,-9,25,9,'#f5c179',4);line(-25,9,0,10,'#f5c179',3);
 poly([[-11,-10],[-8,-27],[2,-32],[12,-22],[7,-9]],'#465f86','#9fd8f9',1.8);line(-6,-18,-20,-7,'#bfd8e9',5);line(8,-19,20,-7,'#bfd8e9',5);round(-7,-38,20,17,7,'#f7cb69','#ffefb4');round(2,-35,12,9,4,'#263b58');line(-22,-8,-14,-12,'#e1faff',3);line(22,-8,14,-12,'#e1faff',3);
 poly([[-10,17],[0,30+Math.sin(t*22)*5],[10,17]],'#6cf4d2aa');if(invuln>0)ellipse(0,0,48,39,null,'#8ef7f583',2);
 c.restore();
}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function pickup(p){const col=p.type==='twin'?'#b59aff':p.type==='repair'?'#ff93b2':'#7effce';c.shadowColor=col;c.shadowBlur=12;round(p.x-13,p.y-13,26,26,7,'#152b44',col);c.shadowBlur=0;txt(p.type==='twin'?'↟':p.type==='repair'?'+':'ϟ',p.x,p.y+7,col,19)}
function generateParticles(e){if(fx){fx.add(e);return}if(reduced)return;const n=e.type==='burst'?18:e.type==='hit'?15:e.type==='spark'?5:e.type==='pickup'?12:0;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=45+Math.random()*150;particles.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.27+Math.random()*.45,max:.7,color:e.color||'#e8fff8'})}if(particles.length>280)particles.splice(0,particles.length-280)}
function render(dt){background(visualTime);
 for(const e of game.enemies){drone(e,visualTime);if(game.warning?.id===e.id){ellipse(e.x,e.y,e.r+11,e.r+11,null,'#ffb96a',3);txt('!',e.x,e.y-e.r-19,'#ffdf95',17)}}
 for(const b of game.shotsFired){line(b.x,b.y+16,b.x,b.y-4,'#5bcbdc69',8);line(b.x,b.y+8,b.x,b.y-5,'#c7fff0',3)}
 for(const b of game.hazards){ellipse(b.x,b.y,b.r+3,b.r+3,b.color+'44');ellipse(b.x,b.y,b.r,b.r,b.color);ellipse(b.x,b.y,2,2,'#fff0d5')}
 for(const p of game.pickups)pickup(p);
 if(game.status!=='gameover')bike(game.player,visualTime,game.invuln);
 if(game.pulseTime>0){const k=1-game.pulseTime/.75;c.save();c.globalAlpha=1-k;ellipse(game.player.x,game.player.y,35+k*460,30+k*410,null,'#9ffce8',5);ellipse(game.player.x,game.player.y,22+k*420,18+k*400,null,'#a7a3ff',2);c.restore();}
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.life<=0){particles.splice(i,1);continue}c.globalAlpha=clamp(p.life/p.max,0,1);ellipse(p.x,p.y,2.6,2.6,p.color);c.globalAlpha=1}
 if(fx){fx.step(dt);fx.draw(c)}
 if(game.dodgeTime>0)ellipse(game.player.x,game.player.y,55,33,null,'#b4ffe1',3);
 if(game.combo>=2)txt('COMBO ×'+game.combo,W-22,37,'#ffe28e',17,'right');
 if(game.boost>0)txt('DOBLE TRET · '+Math.ceil(game.boost)+'s',18,37,'#d6bcff',13,'left');
 if(game.flash>0&&!reduced&&game.status!=='gameover'){c.fillStyle='rgba(255,96,126,'+(game.flash*.38)+')';c.fillRect(0,0,W,H)}
}
function beep(freq,duration=.09,type='triangle'){if(!sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});const osc=audio.createOscillator(),gain=audio.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,audio.currentTime);osc.frequency.exponentialRampToValueAtTime(Math.max(65,freq*.77),audio.currentTime+duration);gain.gain.setValueAtTime(.045,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration)}catch{}}
function boom(type){if(!sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});if(window.BiciSpaceFX?.sound(audio,type))return}catch{}beep(type==='boss'||type==='end'?82:125,type==='boss'||type==='end'?.48:.18,'triangle')}
function notice(t){bannerText=t;bannerTime=2.1;$('banner').textContent=t;$('banner').hidden=false;$('live').textContent=t}
function events(){for(const e of game.events.splice(0)){generateParticles(e);switch(e.type){case 'fire':beep(640,.045);break;case 'burst':boom('burst');break;case 'boss':boom('boss');notice('CAP DE SECTOR DESTRUÏT!');break;case 'spark':beep(510,.055,'triangle');break;case 'end':boom('end');break;case 'hit':boom('hit');notice('Impacte! '+game.lives+' vides');break;case 'pulse':beep(880,.22);notice('POLSWAVE ACTIVADA');break;case 'pickup':beep(1040,.14);notice(game.boost>0?'Càpsula recollida!':'Energia o vida recuperada');break;case 'dodge':beep(540,.13);break;case 'clear':notice('SECTOR '+game.wave+' PROTEGIT');beep(780,.2);break;case 'wave':notice(game.wave%4===0?'ALERTA · CAP DE SECTOR':'ONADA '+game.wave);break}}}
function saveBest(){let changed=game.score>best.score||game.wave>best.wave;if(game.score>best.score){newRecord=true;best.score=game.score}best.wave=Math.max(best.wave,game.wave);if(changed){try{daily?A?.dailySave(localStorage,dailyId(),best.score,dailyDay):localStorage.setItem(recordKey(),JSON.stringify(best))}catch{}}}
function hud(){const value=[game.score,game.wave,game.lives,Math.floor(game.dodgeCooldown*10),difficulty,daily,Math.floor(game.charge),best.score,best.wave,mode].join(':');if(value===lastHud)return;lastHud=value;$('score').textContent=number(game.score);$('wave').textContent=String(game.wave).padStart(2,'0');$('lives').textContent=Array.from({length:E.DIFFICULTIES[difficulty].lives},(_,i)=>i<game.lives?'◆':'◇').join(' ');$('lives').setAttribute('aria-label',game.lives+' vides');$('charge').textContent=Math.floor(game.charge)+'%';$('chargeBar').style.width=game.charge+'%';$('best').textContent=number(best.score);$('bestWave').textContent='Onada rècord '+String(best.wave).padStart(2,'0');$('pulse').disabled=mode!=='playing'||game.charge<99.999;$('pulse').classList.toggle('ready',!$('pulse').disabled);$('difficulty').disabled=['playing','paused'].includes(mode);$('daily').disabled=['playing','paused'].includes(mode);$('recordLabel').textContent=daily?'RÈCORD D’AVUI':'RÈCORD '+E.DIFFICULTIES[difficulty].name.toUpperCase();$('dodge').disabled=mode!=='playing'||game.dodgeCooldown>0;$('dodge').textContent=game.dodgeCooldown>0?'⚡ '+game.dodgeCooldown.toFixed(1)+' s':'⚡ ESQUIVA';$('pause').disabled=mode==='ready'||mode==='over';$('pause').textContent=mode==='paused'?'▶':'Ⅱ';$('pause').setAttribute('aria-label',mode==='paused'?'Continua':'Pausa')}
function clear(){keys.clear();held.clear();drag=null;queuedPulse=false;queuedDodge=false;document.querySelectorAll('.active').forEach(b=>b.classList.remove('active'))}
function overlay(title,description,button,kicker,recap=''){$('title').textContent=title;$('description').textContent=description;$('start').textContent=button;$('kicker').textContent=kicker;$('recap').textContent=recap;$('restart').hidden=mode!=='paused';$('overlay').hidden=false}
function begin(){dailyDay=A?.day()||'';loadBest();game=E.start(daily&&A?A.dailySeed(dailyId(),dailyDay):(Date.now()^Math.random()*0xffffffff)>>>0,difficulty);newRecord=false;mode='playing';prior=0;lastWave=0;particles.length=0;fx?.clear();ending=0;clear();$('overlay').hidden=true;notice('ONADA 1');beep(520,.13);canvas.focus();hud()}
function pause(){if(mode==='playing'){mode='paused';clear();overlay('PAUSA','La ciutat t’espera.','Continua la partida','PARADA TÈCNICA');hud()}else if(mode==='paused'){mode='playing';prior=0;$('overlay').hidden=true;canvas.focus();hud()}}
function end(){saveBest();mode='over';clear();overlay('MISSIÓ ACABADA',newRecord?'Nou rècord personal!':'Torna a l’òrbita i supera el teu rècord.','Torna a jugar','FINAL DE PARTIDA',game.score.toLocaleString('ca-ES')+' punts · Onada '+game.wave+' · '+game.kills+' drons · '+Math.round(100*game.landed/Math.max(1,game.shots))+'% precisió');hud();$('start').focus()}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.035,Math.max(0,(t-(prior||t))/1000));prior=t;visualTime+=mode==='paused'?0:dt;const pad=padController?.poll();A?.status($('padStatus'),pad);if(pad?.pressed.pause&&!document.hidden){if(['ready','over'].includes(mode))begin();else pause()}
 if(mode==='playing'){
 const has=k=>keys.has(k)||[...held.values()].includes(k)||pad?.held[k==='fire'?'main':k];
 const input={left:has('left'),right:has('right'),up:has('up'),down:has('down'),fire:has('fire')||!!drag,pulse:queuedPulse||pad?.pressed.rotate,dodge:queuedDodge||pad?.pressed.secondary,targetX:drag?.x,targetY:drag?.y};queuedPulse=false;queuedDodge=false;E.step(game,input,dt);events();if(game.score>best.score||game.wave>best.wave)saveBest();if(game.status==='gameover'){ending+=dt;if(ending>=(reduced?.32:.85))end();}
 if(bannerTime>0){bannerTime-=dt;if(bannerTime<=0)$('banner').hidden=true}
 }
 render(mode==='paused'?0:dt);hud();
}
const bindings={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',' ':'fire',j:'fire',Shift:'pulse',x:'dodge',p:'pause',Escape:'pause'};
window.addEventListener('keydown',e=>{const k=bindings[e.key.length===1?e.key.toLowerCase():e.key];if(!k||e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('input,select,textarea,a,[contenteditable=true]')||((e.target?.tagName==='BUTTON'||e.target?.tagName==='A')&&e.key===' '))return;if(mode==='ready'||mode==='over')return;e.preventDefault();if(k==='pause'&&!e.repeat){pause();return}if(mode!=='playing')return;if(k==='pulse'&&!e.repeat)queuedPulse=true;else if(k==='dodge'&&!e.repeat)queuedDodge=true;else if(!['pulse','dodge'].includes(k))keys.add(k)});
window.addEventListener('keyup',e=>keys.delete(bindings[e.key.length===1?e.key.toLowerCase():e.key]));
for(const b of document.querySelectorAll('[data-key]')){const release=e=>{held.delete(e.pointerId);if(![...held.values()].includes(b.dataset.key))b.classList.remove('active')};b.addEventListener('pointerdown',e=>{e.preventDefault();if(mode!=='playing')return;b.setPointerCapture?.(e.pointerId);held.set(e.pointerId,b.dataset.key);b.classList.add('active')});for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,release);b.addEventListener('click',e=>{if(e.detail===0&&mode==='playing'){held.set('keyboard-'+b.dataset.key,b.dataset.key);setTimeout(()=>held.delete('keyboard-'+b.dataset.key),180)}})}
function pointer(e){const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/W,r.height/H),ox=(r.width-W*scale)/2,oy=(r.height-H*scale)/2;return {x:clamp((e.clientX-r.left-ox)/scale,27,W-27),y:clamp((e.clientY-r.top-oy)/scale,H-191,H-32),id:e.pointerId}}
canvas.addEventListener('pointerdown',e=>{if(mode!=='playing')return;e.preventDefault();canvas.setPointerCapture?.(e.pointerId);drag=pointer(e)});canvas.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)drag=pointer(e)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(drag?.id===e.pointerId)drag=null});
$('difficulty').onchange=()=>{difficulty=E.DIFFICULTIES[$('difficulty').value]?$('difficulty').value:'normal';game=E.start(20261213,difficulty);dailyDay=A?.day()||'';loadBest();lastHud='';hud()};$('daily').onclick=()=>{if(!A)return;daily=!daily;dailyDay=A.day();$('daily').setAttribute('aria-pressed',String(daily));$('daily').textContent=daily?'Repte del dia · activat':'Repte del dia';loadBest();lastHud='';hud()};$('dodge').onclick=()=>{queuedDodge=true;canvas.focus()};$('start').onclick=()=>mode==='paused'?pause():begin();$('restart').onclick=begin;$('pulse').onclick=()=>{queuedPulse=true;canvas.focus()};$('pause').onclick=pause;$('sound').onclick=()=>{sound=!sound;$('sound').textContent='So: '+(sound?'ON':'OFF');$('sound').setAttribute('aria-pressed',String(sound));if(sound)beep(520,.12);if(mode==='playing')canvas.focus()};
window.addEventListener('blur',()=>{if(mode==='playing')pause();else clear()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')pause()});
hud();requestAnimationFrame(loop);
})();
