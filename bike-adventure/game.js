(() => {
'use strict';
const E=window.BikeAdventure,R=window.PedalQuestRider,$=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d'),preview=$('avatarPreview'),pc=preview.getContext('2d');
const W=960,H=500,SAVE='bicipark.pedalquest.v1',keys=new Set(),holds=new Map();let s=null,paused=false,frame=0,last=0,clock=0,saveClock=0,lastNotice='',audio=null,sound=false,jumpQueued=false,drawTime=0,rideMotion={},previewMode='walk',lastPreview=0;
const colors=[{sky:['#f8a871','#f8d794','#e0a37b'],hill:'#bc7774',far:'#8e8290',road:'#344a5c',dirt:'#273846',trim:'#f8cc8e',sun:'#fff0c1'},{sky:['#566d80','#9cba9d','#d5d9bb'],hill:'#769087',far:'#416965',road:'#697c53',dirt:'#394434',trim:'#d2ce8a',sun:'#e5ecd2'},{sky:['#58b1c2','#a6e2d9','#fff1d2'],hill:'#7db8b3',far:'#4a959f',road:'#b6ad81',dirt:'#967d60',trim:'#f2e7ba',sun:'#fff8ce'}];
const hash=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x);};
const line=(c,x1,y1,x2,y2,stroke,w=2)=>{c.strokeStyle=stroke;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};
function poly(c,points,fill,stroke,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function ellipse(c,x,y,rx,ry,fill,stroke,width=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
function round(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
function label(c,text,x,y,fill='#fdf4d4',size=14,align='center'){c.fillStyle=fill;c.font='800 '+size+'px system-ui';c.textAlign=align;c.fillText(text,x,y)}
function sky(c,w,h,zone,cam,t){const p=colors[zone],g=c.createLinearGradient(0,0,0,h);p.sky.forEach((v,i)=>g.addColorStop(i/2,v));rect(c,0,0,w,h,g);ellipse(c,w*.74-cam*.035,100,62,62,p.sun);ellipse(c,w*.74-cam*.035,100,74,74,null,'#fff4',3);
 for(let i=0;i<7;i++){let x=((i*230+hash(i+zone)*100-cam*.08-t*3)%(w+300)+w+300)%(w+300)-150,y=45+hash(i+67)*95;for(let j=0;j<4;j++)ellipse(c,x+j*24,y-(j%2)*7,27,9,'#ffffff3d');}
 for(let k=0;k<2;k++){const a= k===0?.12:.23;const points=[[0,h]];for(let x=0;x<=w+10;x+=12){let xx=x+cam*a;const y=205+k*42+Math.sin(xx/98+k)*23+Math.sin(xx/41+k*2)*9;points.push([x,y])}points.push([w,h]);poly(c,points,k===0?p.hill:p.far)}
}
function building(c,x,y,i){let w=46+hash(i+5)*52,h=55+hash(i+15)*133;rect(c,x,y-h,w,h,i%3===0?'#69717e':i%3===1?'#8a777b':'#9b8280');rect(c,x-3,y-h-5,w+6,5,'#4c5967');for(let ry=10;ry<h-10;ry+=16)for(let rx=8;rx<w-5;rx+=13){rect(c,x+rx,y-h+ry,5,8,hash(i+rx+ry)>.55?'#fde5a4':'#c3b0a1');}if(i%4===0)line(c,x+w*.7,y-h,x+w*.7,y-h-17,'#59616a',2)}
function tree(c,x,y,scale,kind=0){c.save();c.translate(x,y);c.scale(scale,scale);if(kind===2){line(c,0,0,5,-100,'#725844',9);for(let i=0;i<6;i++){let a=-Math.PI*.95+i*Math.PI*.76/5;poly(c,[[5,-100],[5+Math.cos(a)*70,-112+Math.sin(a)*35],[5+Math.cos(a+.18)*40,-100+Math.sin(a+.18)*24]],i%2?'#427f68':'#3b6857')}}else if(kind===1){rect(c,-5,-100,10,100,'#725b46');for(let i=0;i<4;i++){let r=42-i*7,cy=-45-i*24;poly(c,[[-r,cy+18],[0,cy-53],[r,cy+18]],i%2?'#2d5651':'#467467');}}else{rect(c,-4,-57,8,57,'#75584b');ellipse(c,-12,-67,25,26,'#6b8a63');ellipse(c,15,-67,23,29,'#7fa56f');ellipse(c,0,-88,26,25,'#88ae73');}c.restore()}
function background(c,zone,cam,t){sky(c,W,H,zone,cam,t);let n=Math.floor(cam*.38/86)-2;
 for(let i=n;i<n+17;i++){let x=i*86-cam*.38;if(zone===0)building(c,x,312,i);else if(zone===1)tree(c,x,330,.7+hash(i)*.45,1);else{if(i%3===0)tree(c,x,325,.7+hash(i)*.4,2);else{let y=291+hash(i)*9;line(c,x-15,y,x+44,y,'#b1e6dd',2)}}}
 if(zone===2){const g=c.createLinearGradient(0,278,0,350);g.addColorStop(0,'#479aa8');g.addColorStop(1,'#93d1c5');rect(c,0,276,W,69,g);for(let i=0;i<8;i++){let x=((i*163-cam*.4+t*19)%1200+1200)%1200-120;line(c,x,288+(i%3)*16,x+60,288+(i%3)*16,'#e1f4d0aa',2)}}
 n=Math.floor(cam*.72/210)-1;for(let i=n;i<n+8;i++){let x=i*210-cam*.72;if(zone===0){rect(c,x,256,7,90,'#3b5960');line(c,x+3,258,x+29,258,'#3b5960',4);ellipse(c,x+29,262,7,4,'#ffe4a3')}else tree(c,x,359,1+hash(i)*.3,zone===1?1:2)}
}
function ground(c,zone,cam){const p=colors[zone],pts=[];for(let x=-10;x<=W+10;x+=5)pts.push([x,E.terrain(zone,x+cam)]);poly(c,[...pts,[W+20,H],[-20,H]],p.dirt);
 const road=pts.map(([x,y])=>[x,y+48]);poly(c,[...pts,...road.reverse()],p.road);
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=p.trim;c.lineWidth=4;c.stroke();
 let n=Math.floor(cam/86)-1;for(let i=n;i<n+14;i++){let x=i*86-cam,y=E.terrain(zone,x+cam)+30;line(c,x,y,x+30,E.terrain(zone,x+cam+30)+30,'#f3dfa688',3)}
 for(let i=Math.floor(cam/32)-1;i<Math.floor((cam+W)/32)+2;i++){let x=i*32-cam,y=E.terrain(zone,x+cam)+60+hash(i)*71;ellipse(c,x,y,4+hash(i+4)*8,2,'#141e2350')}
}
function bikeDraw(c,color,phase=0){
 const tire='#142335',rim='#dceaf5';for(const x of [-35,35]){
 const tireShade=c.createLinearGradient(x-21,-23,x+20,24);tireShade.addColorStop(0,'#50647c');tireShade.addColorStop(.42,tire);tireShade.addColorStop(1,'#0c1826');
 ellipse(c,x,0,24,24,null,tireShade,8);ellipse(c,x,0,20.5,20.5,null,'#f1bc45',2.4);ellipse(c,x,0,18.7,18.7,null,rim,1);
 for(let j=0;j<12;j++){let a=j*Math.PI/6+phase;line(c,x,0,x+18*Math.cos(a),18*Math.sin(a),'#a2b7c9',.8);line(c,x+25*Math.cos(a),25*Math.sin(a),x+27*Math.cos(a),27*Math.sin(a),'#40516a',1.45)}
 ellipse(c,x,0,5,5,'#4e6882','#1b3045',1);ellipse(c,x,0,2.4,2.4,'#e4f0fb')}
 const frame=[[[-35,0],[-13,-30]], [[-13,-30],[3,0]], [[3,0],[-35,0]], [[-13,-30],[24,-31]], [[3,0],[24,-31]], [[24,-31],[35,0]]];
 for(const [[a,b],[d,e]]of frame)line(c,a,b,d,e,'#162638',8);
 for(const [[a,b],[d,e]]of frame){line(c,a,b,d,e,color,5.8);line(c,a,b-1.6,d,e-1.6,'#ffffff8b',1.5)}
 line(c,24,-31,20,-45,'#c7dce8',3.3);line(c,20,-45,31,-47,'#152c44',5);line(c,25,-46,31,-47,'#6a8bb5',2);
 line(c,-13,-30,-16,-36,'#d7e3ed',3.5);line(c,-25,-37,-8,-37,'#192a42',7);line(c,-24,-39,-9,-39,'#9babc1',1.6);
 ellipse(c,3,0,8,8,'#33485e','#e5e9f2',1.7);ellipse(c,3,0,3,3,'#9cb4c5');line(c,3,0,3+9*Math.cos(phase),9*Math.sin(phase),'#edf5ff',2.4);
 const px=3+9*Math.cos(phase),py=9*Math.sin(phase);line(c,px-4,py,px+5,py,'#263b53',3.3)
}
function garageDraw(c,x,y){c.save();c.translate(x,y);rect(c,-67,-96,134,96,'#294650');poly(c,[[-80,-95],[0,-142],[80,-95]],'#213541','#15272c',2);rect(c,-57,-82,114,15,'#afdb5d');label(c,'BIKE LAB',0,-70,'#182a2d',13);rect(c,-43,-55,86,55,'#1c3038');rect(c,-37,-49,74,49,'#344e51');line(c,-36,-44,36,-44,'#77918b',2);for(let i=0;i<3;i++)line(c,-36,-34+i*12,36,-34+i*12,'#77918b',1);round(c,49,-7,14,7,3,'#ecce8b');ellipse(c,0,-117,9,9,'#fbd374');line(c,-4,-117,4,-117,'#213541',3);c.restore()}
function signs(c,zone,cam,t){const z=E.ZONES[zone],gx=z.garage-cam,gy=E.terrain(zone,z.garage);garageDraw(c,gx,gy);const flag=z.goal-cam,fy=E.terrain(zone,z.goal);line(c,flag,fy,flag,fy-103,'#293d43',5);for(let a=0;a<5;a++)for(let b=0;b<3;b++)rect(c,flag+a*10,fy-101+b*10,10,10,(a+b)%2?'#f5edd3':'#243238');label(c,'META',flag,fy-115,'#fff6dd',14);
 for(const r of z.ramp){let x=r-cam,y=E.terrain(zone,r);poly(c,[[x-9,y-20],[x+9,y-20],[x,y-32]],'#ffe0a6');}
 for(const h of z.hazards){if(s.hit.has(h))continue;let x=h-cam,y=E.terrain(zone,h);if(zone===0){poly(c,[[x-13,y],[x+13,y],[x+7,y-28],[x-7,y-28]],'#f8704c','#5e3d37',2);rect(c,x-11,y-13,22,6,'#f9dfaf')}else{ellipse(c,x,y-9,15,12,'#62594b','#322e29',2);line(c,x-7,y-16,x+5,y-12,'#d5bb94',2)}}
 for(const coin of E.coinsFor(zone)){if(s.collected.has(coin.id)||coin.x<cam-25||coin.x>cam+W+25)continue;const x=coin.x-cam,y=coin.y+Math.sin(t*5+coin.x)*4,w=8+4*Math.abs(Math.sin(t*3+coin.x));ellipse(c,x,y,w,12,'#ffce5b','#77582b',2);ellipse(c,x,y,w*.55,8,null,'#fff2b5',1.5);label(c,'✦',x,y+4,'#a67a29',9)}
}
function world(){if(!s)return;let cam=Math.max(0,Math.min(E.ZONES[s.zone].goal-W+120,s.x-240));ctx.clearRect(0,0,W,H);background(ctx,s.zone,cam,drawTime);ground(ctx,s.zone,cam);signs(ctx,s.zone,cam,drawTime);
 const p=s.x-cam,y=E.terrain(s.zone,s.x);ellipse(ctx,p,y+6,s.mode==='ride'?48:17,6,'#0e202c55');
 if(s.mode==='walk'){const bx=260-cam,by=E.terrain(s.zone,260);ctx.save();ctx.translate(bx,by-24);bikeDraw(ctx,E.bike(s).color);ctx.restore();label(ctx,'BICICLETA',bx,by-83,'#fcf5dd',13);ellipse(ctx,bx,by-63,12,12,'#a9ec54');label(ctx,'E',bx,by-59,'#223523',12);ctx.save();ctx.translate(p,y);R.draw(ctx,s.profile,s.x/13,'walk',s.dir,{moving:Math.abs(s.v)>2,speed:s.v});ctx.restore()}
 else{const hillSlope=(E.terrain(s.zone,s.x+30)-E.terrain(s.zone,s.x-30))/60;
 ctx.save();ctx.translate(p,y-24-s.air);ctx.rotate(s.air>0?s.angle:Math.atan(hillSlope));ctx.scale(s.dir,1);bikeDraw(ctx,E.bike(s).color,s.x/18);R.draw(ctx,s.profile,s.x/18,'ride',1,{...rideMotion,speed:s.v,airborne:s.air>0,moving:Math.abs(s.v)>2});ctx.restore();}
 if(s.flash>0){rect(ctx,0,0,W,H,'rgba(239,93,76,'+Math.min(s.flash,.18)+')')}
 if(Math.abs(s.v)>300){for(let i=0;i<7;i++){let x=(Math.floor(drawTime*225)+i*173)%W,y=156+i*19;line(ctx,x,y,x+35,y,'#ffffff40',2)}}
}
function getProfile(){return Object.fromEntries([...document.querySelectorAll('#setup input:checked')].map(e=>[e.name,e.value]));}
function previewAvatar(t=performance.now()){
 if(!pc)return;const p=getProfile(),sec=typeof t==='number'?t/1000:performance.now()/1000,phase=sec*5;
 const g=pc.createLinearGradient(0,0,460,340);g.addColorStop(0,'#0c1935');g.addColorStop(.58,'#183b65');g.addColorStop(1,'#101f3c');rect(pc,0,0,460,340,g);
 const glow=pc.createRadialGradient(235,146,16,235,146,175);glow.addColorStop(0,'#438ee33d');glow.addColorStop(1,'#438ee300');rect(pc,0,0,460,340,glow);
 for(let i=0;i<8;i++){const y=246+i*15;line(pc,0,y,460,y,'#b4d7ff13',1)}
 for(let i=-5;i<=5;i++)line(pc,230+i*38,246,230+i*92,340,'#b4d7ff16',1);
 const ride=previewMode!=='walk',trick=previewMode==='trick';
 const stunt=trick?R.trickPreview(sec):{airborne:false,offset:0,rotation:0};
 ellipse(pc,230,301,ride?113:50,10,'#09162daa');
 pc.save();pc.translate(230,ride?(trick?250:245)+stunt.offset:292);const scale=trick?1.65:ride?2.16:2.44;pc.scale(scale,scale);if(ride){if(trick){pc.translate(0,-39);pc.rotate(stunt.rotation);pc.translate(0,39)}bikeDraw(pc,'#49a9ef',phase);}
 R.draw(pc,p,phase,ride?'ride':'walk',1,{moving:true,accelerating:ride,airborne:stunt.airborne,speed:ride?160:60});pc.restore();
 label(pc,'PEDAL QUEST',18,24,'#c8dfff',13,'left');label(pc,'ARCADE 3D · ESTUDI DEL PERSONATGE',18,40,'#8fbadf',9,'left');
 label(pc,previewMode==='walk'?'A PEU':trick?'ACROBÀCIA':'AMB BICICLETA',442,24,'#ffe27b',10,'right');
}
function readSave(){try{const data=JSON.parse(localStorage.getItem(SAVE)||'null');return data&&typeof data==='object'?data:null}catch{return null}}
function save(){if(!s)return;try{localStorage.setItem(SAVE,JSON.stringify(E.snapshot(s)));$('continue').hidden=false}catch{$('saveNote').textContent='El navegador no permet desar el progrés.'}}
function showDialog(d){clearInputs();if(!d.open){try{d.showModal()}catch{d.setAttribute('open','')}}}
function closeDialog(d){if(d.open){try{d.close()}catch{d.removeAttribute('open')}}}
function halt(){clearInputs();if(s)s.v=0}
function clearInputs(){keys.clear();holds.clear();jumpQueued=false;document.querySelectorAll('.control-group .active').forEach(e=>e.classList.remove('active'))}
function zoneButtons(){let host=$('zones');host.replaceChildren();E.ZONES.forEach((z,i)=>{const b=document.createElement('button');b.type='button';b.disabled=i>s.unlocked;b.setAttribute('aria-current',String(i===s.zone));b.textContent=(s.completed.includes(i)?'✓ ':i>s.unlocked?'🔒 ':'')+z.name;const d=document.createElement('small');d.textContent=s.completed.includes(i)?'Completada':i>s.unlocked?'Completa el món anterior':'Disponible';b.append(d);b.onclick=()=>{if(E.travel(s,i)){closeDialog($('complete'));clearInputs();zoneButtons();save();world();updateHud()}};host.append(b)})}
function begin(continueGame=false){let existing=readSave();s=E.create(getProfile(),continueGame&&existing?existing:{});$('setup').hidden=true;$('play').hidden=false;$('pause').disabled=false;paused=false;clearInputs();zoneButtons();save();last=0;updateHud();world();canvas.focus();}
function updateHud(){const z=E.ZONES[s.zone];$('zoneName').textContent=z.name;$('speed').textContent=Math.round(Math.abs(s.v)/8);$('coins').textContent=s.coins;$('integrity').textContent=s.integrity+'%';$('integrityBar').style.width=s.integrity+'%';$('integrityBar').style.background=s.integrity<35?'#f07567':'#b9ed56';$('points').textContent=s.score.toLocaleString('ca-ES');$('progressBar').style.width=(s.x/z.goal*100)+'%';
 $('mission').textContent=s.mode==='walk'?'MISSIÓ 01 · Troba la bicicleta':s.finished?'MISSIÓ COMPLETADA':'MISSIÓ · Arriba a la meta';
 $('speedHint').textContent=s.mode==='walk'?'A peu':E.bike(s).name+(s.air>0?' · A l’aire':s.dir<0?' · ← Esquerra':' · → Dreta');
 const pick=s.mode==='walk'&&E.near(s.x,260,70),garage=s.mode==='ride'&&s.air===0&&E.near(s.x,z.garage,100)&&Math.abs(s.v)<60;
 $('repairHelp').disabled=s.mode!=='ride'||s.air>0||s.finished||paused||s.garageOpen;$('repairHelp').textContent=s.integrity<100?'🔧 Reparar bici · '+s.integrity+'%':'🔧 Reparar bici';
 const b=$('interact');b.hidden=!(pick||garage)||s.finished||paused;b.textContent=pick?'E · Recull la bicicleta':'E · Entra al taller';let note=s.noticeTime>0?s.notice:'';if(note!==lastNotice){$('toast').textContent=note;lastNotice=note}
}
function shop(){const host=$('bikes');host.replaceChildren();host.hidden=s.roadside;$('upgrade').hidden=s.roadside;$('garageKicker').textContent=s.roadside?'ASSISTÈNCIA MECÀNICA':'PIT STOP · TALLER';$('garageTitle').textContent=s.roadside?'Repara la bicicleta.':'Fes-la teva.';for(const b of s.roadside?[]:E.BIKES){const button=document.createElement('button');button.type='button';button.className='bike-card';button.setAttribute('aria-pressed',String(s.bike===b.id));button.disabled=!s.owned.includes(b.id)&&s.coins<b.price;const icon=document.createElement('span');icon.className='bike-icon';icon.textContent='🚲';icon.style.color=b.color;const title=document.createElement('span');title.textContent=b.name;const price=document.createElement('small');price.textContent=s.bike===b.id?'Equipada':s.owned.includes(b.id)?'Equipa':'⬢ '+b.price;button.append(icon,title,price);button.onclick=()=>{if(E.service(s,b.id)){blip(540);save();shop()}};host.append(button)}
 $('garageInfo').textContent='⬢ '+s.coins+' monedes · Estat '+s.integrity+'% · Nivell '+s.upgrade+'/3';$('repair').textContent=s.integrity===100?'Bici al 100%':'Repara al 100% · Gratis';$('repair').disabled=s.integrity===100;$('upgrade').textContent=s.upgrade===3?'Nivell màxim':'Millora · ⬢ '+(25+20*s.upgrade);$('upgrade').disabled=s.upgrade===3||s.coins<25+20*s.upgrade;$('garageMessage').textContent=s.notice;}
function interact(){if(!s||paused||s.finished)return;const result=E.interact(s);if(result==='garage'){shop();showDialog($('garage'))}if(result){save();blip(520);updateHud();if(result==='bike')canvas.focus()}}
function finish(){if($('complete').open)return;halt();save();zoneButtons();$('summary').textContent=s.score.toLocaleString('ca-ES')+' punts · '+s.tricks+' voltes completades · '+s.coins+' monedes.';$('next').hidden=s.zone>=E.ZONES.length-1;$('next').textContent='Següent món: '+(E.ZONES[s.zone+1]?.name||'');showDialog($('complete'));blip(780)}
function blip(freq){if(!sound)return;try{audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(freq,audio.currentTime);g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.13);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.15)}catch{}}
function step(t){frame=requestAnimationFrame(step);drawTime=t/1000;if(!s||paused||$('setup').hidden===false){last=t;if(!$('setup').hidden&&t-lastPreview>45){previewAvatar(t);lastPreview=t;}return}const dt=Math.min(.05,Math.max(0,(t-(last||t))/1000));last=t;clock+=dt;
 if(!s.garageOpen&&!s.finished){const held=k=>[...holds.values()].includes(k);const input={left:keys.has('ArrowLeft')||keys.has('a')||held('left'),right:keys.has('ArrowRight')||keys.has('d')||held('right'),accel:keys.has('ArrowUp')||keys.has('w')||held('accel'),brake:keys.has('ArrowDown')||keys.has('s')||held('brake'),jump:jumpQueued};rideMotion={braking:input.brake||(s.air===0&&((input.left&&s.dir>0)||(input.right&&s.dir<0))),accelerating:input.accel||input.left||input.right};jumpQueued=false;const coins=s.coins,air=s.air;E.tick(s,input,dt);if(s.coins>coins)blip(760);if(!air&&s.air)blip(270);saveClock+=dt;if(saveClock>=4){save();saveClock=0}}
 world();updateHud();if(s.finished)finish();}
$('setup').addEventListener('change',previewAvatar);for(const b of document.querySelectorAll('[data-preview-mode]'))b.onclick=()=>{previewMode=b.dataset.previewMode;for(const x of document.querySelectorAll('[data-preview-mode]'))x.setAttribute('aria-pressed',String(x===b));previewAvatar()};$('start').onclick=()=>{if(!readSave()||confirm('Començar una partida nova? La progressió anterior se substituirà.'))begin(false)};$('continue').onclick=()=>begin(true);$('interact').onclick=interact;$('jump').onclick=e=>{if(e.detail===0)jumpQueued=true};$('jump').addEventListener('pointerdown',e=>{e.preventDefault();jumpQueued=true});for(const b of document.querySelectorAll('[data-hold]')){const release=e=>{holds.delete(e.pointerId);if(![...holds.values()].includes(b.dataset.hold))b.classList.remove('active');if(!s?.garageOpen&&!paused)canvas.focus()};b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);holds.set(e.pointerId,b.dataset.hold);b.classList.add('active')});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,release);b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();holds.set('keyboard-'+b.dataset.hold,b.dataset.hold);b.classList.add('active')}});b.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();holds.delete('keyboard-'+b.dataset.hold);b.classList.remove('active')}})}
function pause(){if(!s||s.finished||s.garageOpen)return;paused=true;showDialog($('pauseDialog'))}
function resume(){paused=false;closeDialog($('pauseDialog'));last=0;clearInputs();canvas.focus()}
function setup(){save();paused=true;closeDialog($('pauseDialog'));$('play').hidden=true;$('setup').hidden=false;$('pause').disabled=true;previewAvatar()}
$('pause').onclick=pause;$('resume').onclick=resume;$('returnSetup').onclick=setup;$('changeAvatar').onclick=setup;$('sound').onclick=()=>{sound=!sound;$('sound').textContent='So: '+(sound?'ON':'OFF');$('sound').setAttribute('aria-pressed',String(sound));if(sound)blip(420)};
$('repairHelp').onclick=()=>{if(s&&!paused&&E.openRepair(s)){shop();showDialog($('garage'));save();updateHud()}};
$('closeGarage').onclick=()=>{s.garageOpen=false;s.roadside=false;closeDialog($('garage'));last=0;clearInputs();canvas.focus()};$('repair').onclick=()=>{if(E.service(s,'repair')){save();shop();blip(520)}};$('upgrade').onclick=()=>{if(E.service(s,'upgrade')){save();shop();blip(600)}};
$('next').onclick=()=>{if(E.travel(s,s.zone+1)){closeDialog($('complete'));zoneButtons();save();clearInputs()}};$('replay').onclick=()=>{E.travel(s,s.zone);closeDialog($('complete'));zoneButtons();clearInputs()};
$('garage').addEventListener('cancel',e=>{e.preventDefault();$('closeGarage').click()});$('pauseDialog').addEventListener('cancel',e=>{e.preventDefault();resume()});$('complete').addEventListener('cancel',e=>e.preventDefault());
window.addEventListener('keydown',e=>{if(!s||paused||!$('setup').hidden||s.garageOpen||s.finished||/^(INPUT|SELECT|BUTTON|TEXTAREA)$/.test(e.target?.tagName||''))return;let k=e.key.length===1?e.key.toLowerCase():e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','a','d','w','s','e','Escape'].includes(k)){e.preventDefault();if(k===' '){if(!e.repeat)jumpQueued=true}else if(k==='e'&&!e.repeat)interact();else if(k==='Escape')pause();else keys.add(k)}});
window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));window.addEventListener('blur',clearInputs);document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInputs();save();if(s&&!paused&&!s.garageOpen&&!s.finished&&!$('play').hidden)pause()}});window.addEventListener('pagehide',save);
const old=readSave();if(old){const p=E.avatar(old.profile);for(const [k,v] of Object.entries(p)){const input=document.querySelector('input[name="'+k+'"][value="'+v+'"]');if(input)input.checked=true}$('continue').hidden=false}
previewAvatar();frame=requestAnimationFrame(step);
})();
