(()=>{
'use strict';
const E=window.BlockRideLab,$=id=>document.getElementById(id),canvas=$('world'),c=canvas.getContext('2d'),W=E.W,H=E.H,KEY='bicipark.block-ride-lab.v1';
const A=window.BiciArcade,controller=A?.createController(navigator);let daily=false,dailyDay='';
const params=new URLSearchParams(location.search),initial=E.modes[params.get('demo')]?params.get('demo'):'blocks';
let selected=initial,s=E.create(selected),mode='ready',last=0,clock=0,sound=false,audio=null,best={},notice='',prevHud='',lastEvent='',keys=new Set(),touch=new Map(),repeat={};
try{const data=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k of Object.keys(E.modes))best[k]=Number.isFinite(data[k])?Math.max(0,Math.floor(data[k])):0}catch{}
const dailyId=k=>'block-ride:'+k;const bestValue=k=>daily&&A?A.dailyBest(localStorage,dailyId(k),dailyDay):(best[k]||0);
const themes={blocks:{sky:['#283e73','#475e85','#db9b7a'],far:'#627da0',ground:'#2d526b',accent:'#79ecc6'},cargo:{sky:['#5086aa','#b5d5c9','#efd1a1'],far:'#7cafae',ground:'#345e66',accent:'#ffd585'},rider:{sky:['#151b48','#3f396d','#da9b9c'],far:'#6c5485',ground:'#524f81',accent:'#c4adff'},beat:{sky:['#131534','#222c62','#61396d'],far:'#364370',ground:'#2a345c',accent:'#ff9aca'}};
const palette=E.colors;
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function round(x,y,w,h,r,color,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.6;c.stroke()}}
function poly(points,color,stroke,w=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function line(x,y,X,Y,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function ell(x,y,rx,ry,color,stroke,w=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function text(t,x,y,color='#e6f7fe',size=15,align='center'){c.fillStyle=color;c.font='850 '+size+'px system-ui';c.textAlign=align;c.fillText(t,x,y)}
const hash=n=>{const a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)};
function bg(theme,cam=0){
 const t=themes[theme],g=c.createLinearGradient(0,0,0,H);t.sky.forEach((v,i)=>g.addColorStop(i/2,v));rect(0,0,W,H,g);
 for(let i=0;i<50;i++){const x=((hash(i+12)*W-cam*.04)%W+W)%W,y=12+hash(i+53)*H*.6;ell(x,y,i%8===0?1.8:1,1,theme==='cargo'?'#ffffff36':'#bdeafe8a')}
 const sun=theme==='cargo'?'#fff3be99':theme==='blocks'?'#ffc99e99':'#e3b6ed77';ell(W*.78-cam*.025,94,57,57,sun);ell(W*.78-cam*.025,94,65,65,null,'#e4d3ee32',2);
 for(let k=0;k<2;k++){const pts=[[0,H]];for(let x=0;x<=W+20;x+=16){pts.push([x,252+k*48+Math.sin((x+cam*(.15+k*.08))/112+k)*42+Math.sin((x+cam*.18)/41)*9])}pts.push([W,H]);poly(pts,k?t.ground:t.far)}
 if(theme==='blocks'||theme==='cargo'||theme==='beat'){for(let i=-2;i<18;i++){const k=i+Math.floor(cam*.28/58),x=i*58-(cam*.28%58),h=65+hash(k+70)*130,base=H-55;rect(x,base-h,46,h,theme==='cargo'?'#59898c':'#273f5a');rect(x-2,base-h-4,50,4,'#b1cee155');for(let yy=base-h+10;yy<base-10;yy+=15)for(let xx=x+6;xx<x+40;xx+=12)rect(xx,yy,4,6,hash(yy+xx)>.5?'#fef0b385':'#63849f70')}}
}
function block(x,y,sz,value,ghost=false){const color=palette[(value-1)%palette.length];if(ghost){round(x+2,y+2,sz-4,sz-4,4,color+'28',color+'a0');return}
 c.shadowColor=color;c.shadowBlur=5;round(x+1,y+1,sz-2,sz-2,5,color,'#f1ffff60');c.shadowBlur=0;poly([[x+3,y+sz-5],[x+sz-4,y+sz-5],[x+sz-4,y+4],[x+sz-11,y+12],[x+sz-11,y+sz-12],[x+3,y+sz-12]],'#20364c24');line(x+6,y+5,x+sz-7,y+5,'#ffffffa5',2);ell(x+sz/2,y+sz/2,sz*.105,sz*.105,'#ffffff40');
}
function piece(p,x,y,sz,ghost=false){for(const [a,b] of p.cells)block(x+a*sz,y+b*sz,sz,p.color,ghost)}
function bike(x,y,scale=1,color='#6cf2c5',t=0,cargo=false,dir=1){
 c.save();c.translate(x,y);c.scale(scale*dir,scale);ell(0,4,47,7,'#071b2966');
 for(const px of [-31,31]){ell(px,-20,20,20,'#16223d','#092133',5);ell(px,-20,15,15,'#263c54',color,2);for(let i=0;i<6;i++){const a=i*Math.PI/3+t*6;line(px,-20,px+14*Math.cos(a),-20+14*Math.sin(a),'#9eb8d1',.9)}ell(px,-20,4,4,'#effaff')}
 const frame=[[-31,-20],[-12,-44],[9,-20],[20,-46],[31,-20]];for(let i=0;i<4;i++)line(...frame[i],...frame[i+1],color,4.5);line(-31,-20,9,-20,color,4.5);line(-12,-44,20,-46,color,4.5);line(20,-46,19,-59,'#91b7c9',3);line(19,-59,29,-60,'#d6e9ef',3);line(-22,-47,-9,-47,'#17263b',5);
 const ph=t*5,foot=[9+9*Math.cos(ph),-20+7*Math.sin(ph)];line(-8,-50,-1,-34,'#283c61',9);line(-1,-34,...foot,'#283c61',8);line(foot[0]-4,foot[1],foot[0]+5,foot[1],'#effbfe',4);line(-8,-52,-3,-75,color,15);line(-4,-72,13,-67,'#d9b98e',7);line(13,-67,24,-59,'#d9b98e',7);ell(-1,-83,12,13,'#ffcb89','#193247',2);poly([[-13,-83],[-9,-95],[1,-98],[13,-90],[13,-83]],'#f6cf70','#e7f3ff',1);round(6,-88,12,6,2,'#41647e');
 if(cargo){round(-54,-68,29,27,4,'#d6a86b','#f9e2af');line(-50,-66,-30,-66,'#fff5cc',2);line(-40,-68,-40,-42,'#8a6446',2)}
 c.restore();
}
function gridDraw(board,x,y,sz,light=false){round(x-7,y-7,board[0].length*sz+14,board.length*sz+14,11,'#0e2038e8','#699bc280');board.forEach((row,j)=>row.forEach((v,i)=>{round(x+i*sz+1,y+j*sz+1,sz-2,sz-2,4,light?'#4e6e7b44':'#33526d66','#6889a135');if(v)block(x+i*sz,y+j*sz,sz,v)}))}
function drawBlocks(){
 bg('blocks');const X=196,Y=149,SZ=44;rect(0,488,W,42,'#162d40');line(0,488,W,488,'#ace7d7',3);
 gridDraw(s.board,X,Y,SZ);
 const p=E.landing(s);if(p.valid)piece(s.piece,X+p.x*SZ,Y+p.y*SZ,SZ,true);
 const roof=131;round(X-25,roof,X+10*SZ-X+50,12,5,'#577f8f','#b7d7d7');const bx=X+s.col*SZ+SZ/2,j=s.jump?Math.sin((1-s.jump/.48)*Math.PI)*34:0;bike(bx,roof-j,.72,palette[s.piece.color-1],clock);
 // The current piece floats above the placement column; the preview marks the exact landing.
 const ps=22,dim=E.size(s.piece.cells),px=X+p.x*SZ+(SZ*dim.w-ps*dim.w)/2;piece(s.piece,px,12,ps);line(bx,80,bx,roof-12,'#c5fff177',1.5);
 if(s.fall){const f=s.fall,t=1-f.t/.3;piece({cells:f.cells,color:f.color},X+f.x*SZ,Y+f.y*SZ-(1-t)*110,SZ,true)}
 text('SEGÜENT',713,172,'#e4f6ff',13);round(664,185,112,102,9,'#172c48e6','#84bdd180');const n=E.size(s.next.cells);piece(s.next,720-n.w*15,235-n.h*15,30);
 text('COL·LOCA EN',713,323,'#edf3ee',11);text(Math.ceil(s.timer)+' s',713,356,'#ffe08d',28);round(668,370,101,7,3,'#18324b');round(668,370,101*Math.max(0,s.timer/E.blockTime(s)),7,3,'#ffd78c');
 text('FILES COMPLETES',92,205,'#e4f6ff',10);text(s.rows,92,244,'#9af5d2',34);text('PECES',92,281,'#e4f6ff',10);text(s.placed,92,309,'#ffe695',23);text('NIVELL '+s.level,92,352,'#b3f6de',15);
}
function drawCargo(){
 bg('cargo',s.drive);const x0=38,width=330,lw=width/3,roadBottom=485;
 poly([[x0,33],[x0+width,33],[x0+width,roadBottom],[x0,roadBottom]],'#344d61','#b9d9d1',2);for(let lane=1;lane<3;lane++)for(let y=-30;y<roadBottom;y+=51){line(x0+lw*lane,(y+s.drive%51),x0+lw*lane,(y+s.drive%51)+23,'#e5ece67c',3)}
 for(let i=0;i<3;i++){const x=x0+(i+.5)*lw;round(x-32,387,64,64,10,i===s.lane?'#a3ffcd26':'#122c3b66',i===s.lane?'#a4ffd6':'#6f9fac88')}
 for(const o of s.road){const a=E.size(o.pack.cells),sz=22;piece(o.pack,x0+(o.lane+.5)*lw-a.w*sz/2,o.y,sz)}
 if(s.phase==='deliver')text('ARRIBA AL DESTÍ · ESPAI',x0+width/2,67,'#ffe595',15);
 bike(x0+(s.lane+.5)*lw,442,.62,'#ffe08a',s.drive/45,true);
 text(s.phase==='ride'?'RECULL ELS PAQUETS':'BICI ATURADA',203,25,'#e7f9ff',13);
 const X=460,Y=115,SZ=51;round(425,37,390,446,16,'#133044e6','#98d7d199');text('CAIXA DE CÀRREGA',620,68,'#ffe08a',17);text(s.loaded+' / 4 paquets',620,90,'#d9ecea',13);gridDraw(s.board,X,Y,SZ,true);
 if(s.phase==='pack'){const ok=E.fits(s.board,s.pack.cells,s.cx,s.cy);piece(s.pack,X+s.cx*SZ,Y+s.cy*SZ,SZ,!ok);const a=E.size(s.pack.cells);round(X+s.cx*SZ,Y+s.cy*SZ,a.w*SZ,a.h*SZ,4,null,ok?'#ffffff':'#ff6d89');text(ok?'ESPAI · CÀRREGA':'MOU O GIRA EL PAQUET',620,355,ok?'#a9f9c4':'#ffacc0',14)}
 else text(s.phase==='deliver'?'ESPAI · ENTREGA LA CÀRREGA':'RECULL UN PAQUET AL CARRER',620,354,'#e6f0f0',13);
 const b=E.cargoBalance(s);text('EQUILIBRI',620,392,'#c4d9e3',11);round(475,405,290,9,4,'#344e62');const marker=620+(b.r-b.l)*6;ell(marker,410,8,8,b.diff>4?'#ffaf8b':'#8af6cb','#e8ffff',1);text('ESQ. '+b.l,475,438,'#d5e6ed',12,'left');text('DRETA '+b.r,765,438,'#d5e6ed',12,'right');text('ENTREGUES: '+s.delivered,620,465,'#ffe19a',15);text('PAQUETS PERDUTS '+s.misses,203,508,'#ffe19a',13);
}
function drawRider(){
 const cam=E.clamp(s.x-165,0,s.finish-W+80),floor=398;bg('rider',cam);
 // Suspended road segments, with real traversable gaps and solid colored bridges.
 let pos=0;for(const g of s.gaps){const a=pos-cam,b=g.x-cam;round(a,floor,b-a,48,4,'#3b5279','#b8b1ee');rect(a,floor+35,b-a,9,'#273453');line(a,floor,b,floor,'#d1d3eb',4);for(let xx=Math.max(a,-90);xx<b;xx+=45)line(xx,floor+9,xx+18,floor+9,'#7f91b988',2);
 if(g.done){for(let i=0;i<g.w;i++)block(g.x-cam+i*48,floor,48,(i+g.w)%5+1)}
 else{for(let i=0;i<g.w;i++)block(g.x-cam+i*48,floor,48,(i+g.w)%5+1,true);text('BUIT '+g.w,g.x-cam+g.width/2,floor+79,'#ffd2ea',12)}
 pos=g.x+g.width;}
 round(pos-cam,floor,s.finish+80-pos,48,4,'#3b5279','#b8b1ee');line(pos-cam,floor,s.finish+80-cam,floor,'#d1d3eb',4);
 const target=E.targetGap(s);round(16,16,225,90,11,'#172844ce','#927eb9');text('SEGÜENT PONT',29,39,'#dfd2ff',13,'left');if(target){for(let i=0;i<target.w;i++)block(35+(target.angle?0:i*22),target.angle?44+i*13:53,target.angle?13:22,(i+target.w)%5+1);text(target.angle?'GIRA AMB R':'ESPAI PER CONSTRUIR',225,85,'#d7c0ff',10,'right');const p=target.x-cam+target.width/2;line(p,floor-30,p,floor-6,'#bdeaff',2);poly([[p-7,floor-30],[p+7,floor-30],[p,floor-17]],'#bdeaff');}
 else text('PEDALA FINS AL BUIT',29,74,'#a7d8ed',14,'left');
 round(641,16,179,67,10,'#172844ce','#927eb9');text('VELOCITAT '+Math.round(s.v/8)+' KM/H',654,43,'#e4dcff',13,'left');text('PONTS '+s.bridges+'/'+s.gaps.length,654,66,'#b8f4dd',13,'left');
 const finish=s.finish-cam;if(finish>=0&&finish<W){line(finish,floor,finish,floor-116,'#f8f2da',4);for(let j=0;j<3;j++)for(let i=0;i<4;i++)rect(finish+i*10,floor-115+j*10,10,10,(i+j)%2?'#172c48':'#fff1d2')}
 bike(s.x-cam,floor-s.air,.93,'#b7a4ff',s.x/32);
 round(60,506,720,7,3,'#b1b8e333');round(60,506,720*s.x/s.finish,7,3,'#b7f6d9');
 if(s.failFlash>0)rect(0,0,W,H,'rgba(255,83,120,'+s.failFlash*.24+')');
}
function beatX(lane){return 280+lane*140}
function drawBeat(){
 bg('beat');const top=60,bottom=474,hitY=399;
 for(let l=0;l<3;l++){const x=beatX(l);poly([[x-46,top],[x+46,top],[x+65,bottom],[x-65,bottom]],s.lane===l?'#8c70c63d':'#243a618f','#90aceb65');for(let y=top;y<bottom;y+=47)line(x-44,y,x+44,y,'#6682b837',1);round(x-55,hitY-28,110,56,8,s.lane===l?'#ffd6ff2a':'#0f223eab',s.lane===l?'#ffc2e8':'#91bee7');}
 for(const n of s.notes){if(n.judged)continue;const delta=n.at-s.time;if(delta>2.35||delta<-.30)continue;const y=hitY-delta*147;block(beatX(n.lane)-20,y-20,40,n.color);if(delta<.23&&delta>-.23)ell(beatX(n.lane),y,30,30,null,'#ffffffcc',2)}
 line(215,hitY,625,hitY,'#f2d6ff',2.5);text('LÍNIA D’ENCERT',420,hitY+49,'#ecd9ff',11);bike(beatX(s.lane),511,.65,'#ff9aca',clock*2);
 round(15,17,165,161,12,'#1b254de3','#bd95d9');text('COMBO',97,43,'#e7d2ff',12);text('× '+s.combo,97,83,'#ffabd5',36);text('ENCERTS '+s.hit+'/42',97,117,'#c7fbe7',14);text('ERRADES '+s.misses,97,143,'#d7c7ed',13);
 round(657,17,165,161,12,'#1b254de3','#bd95d9');text('MOSAIC',740,43,'#e7d2ff',12);for(let i=0;i<8;i++){const x=680+i%4*30,y=56+Math.floor(i/4)*33;if(s.mosaic[i])block(x,y,28,s.mosaic[i]);else round(x,y,28,28,4,'#304365','#a9ccde55')}text('8 PECES = +300',740,154,'#ffceeb',12)
}
const draw=()=>{c.clearRect(0,0,W,H);if(s.mode==='blocks')drawBlocks();else if(s.mode==='cargo')drawCargo();else if(s.mode==='rider')drawRider();else drawBeat()};
function beep(type){if(!sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});const q=audio.createOscillator(),g=audio.createGain(),freq={beat:[146.83,220,174.61,196,146.83,261.63,174.61,220][Math.max(0,s.lastBeat)%8],good:720,place:430,bad:125}[type]||320;q.type='triangle';q.frequency.value=freq;g.gain.setValueAtTime(type==='beat'?.045:.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.13);q.connect(g);g.connect(audio.destination);q.start();q.stop(audio.currentTime+.15)}catch{}}
function save(){if(s.score>bestValue(selected)){if(daily&&A)A.dailySave(localStorage,dailyId(selected),s.score,dailyDay);else{best[selected]=s.score;try{localStorage.setItem(KEY,JSON.stringify(best))}catch{}}renderRecords()}}
function renderRecords(){$('records').replaceChildren();for(const [k,v] of Object.entries(E.modes)){const row=document.createElement('div');row.className='record';const a=document.createElement('span'),b=document.createElement('strong');a.textContent=v.name;b.textContent=bestValue(k).toLocaleString('ca-ES');row.append(a,b);$('records').append(row)}}
function clear(){keys.clear();touch.clear();repeat={};document.querySelectorAll('.active').forEach(b=>b.classList.remove('active'))}
function overlay(title,desc,label,recap=''){$('overTag').textContent=E.modes[selected].tag;$('overTitle').textContent=title;$('overText').textContent=desc;$('start').textContent=label;$('overSummary').textContent=recap;$('restart').hidden=mode!=='paused';$('overlay').hidden=false}
function choose(k){if(!E.modes[k])return;save();selected=k;s=E.create(k,57);mode='ready';last=0;notice='';clear();$('toast').hidden=true;try{history.replaceState(null,'','?demo='+k)}catch{}const m=E.modes[k];document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===k)));$('gameName').textContent=m.name;$('tag').textContent=m.tag;$('modeName').textContent=m.name;$('desc').textContent=m.desc;$('goal').textContent=m.goal;$('bindings').replaceChildren();
 for(const [key,label] of m.controls.filter(([key])=>!(k==='beat'&&key==='R'))){const r=document.createElement('div');r.className='binding';const a=document.createElement('kbd'),b=document.createElement('span');a.textContent=key;b.textContent=label;r.append(a,b);$('bindings').append(r)}overlay(m.name,m.desc,'Juga a la demo ▶');prevHud='';hud();draw()}
function begin(){dailyDay=A?.day()||'';s=E.create(selected,daily&&A?A.dailySeed(dailyId(selected),dailyDay):Date.now()>>>0,daily);mode='playing';last=0;clear();notice='';$('toast').hidden=true;$('overlay').hidden=true;prevHud='';hud();canvas.focus();beep('place')}
function pause(){if(mode==='playing'){mode='paused';clear();overlay('Pausa','La demo es reprendrà on l’has deixat.','Continua la partida');hud()}else if(mode==='paused'){mode='playing';$('overlay').hidden=true;last=0;clear();canvas.focus();hud()}}
function finish(){save();mode='over';clear();const m=E.modes[selected];overlay(s.status==='win'?'Repte completat!':'Final de partida',m.name,'Torna a jugar',s.score.toLocaleString('ca-ES')+' punts'+(selected==='beat'?' · '+s.hit+'/'+s.notes.length+' encerts · '+E.beatMedal(s):selected==='rider'?' · '+s.bridges+' ponts construïts':''));hud();$('start').focus()}
function stat(){if(selected==='blocks')return ['FILES',s.rows];if(selected==='cargo')return ['ENTREGUES',s.delivered];if(selected==='rider')return ['VIDES',s.hearts+' / 3'];return ['ENCERTS',s.hit+' / 42']}
function mainLabel(){return selected==='blocks'?'COL·LOCA':selected==='cargo'?s.phase==='deliver'?'ENTREGA':s.phase==='pack'?'CARREGA':'RECULL':selected==='rider'?'CONSTRUEIX':'RITME'}
function hud(){const a=stat(),k=[s.score,a[1],bestValue(selected),daily,mode,s.phase,selected].join(':');if(k===prevHud)return;prevHud=k;$('score').textContent=s.score.toLocaleString('ca-ES');$('statLabel').textContent=a[0];$('stat').textContent=a[1];$('best').textContent=bestValue(selected).toLocaleString('ca-ES');$('recordLabel')&&($('recordLabel').textContent=daily?'RÈCORD D’AVUI':'RÈCORD');$('daily').disabled=['playing','paused'].includes(mode);$('pause').disabled=mode==='ready'||mode==='over';$('pause').textContent=mode==='paused'?'▶':'Ⅱ';$('pause').setAttribute('aria-label',mode==='paused'?'Continua':'Pausa');$('rotate').hidden=selected==='beat';$('rotate').disabled=mode!=='playing'||selected==='cargo'&&s.phase!=='pack';$('discard').hidden=selected!=='cargo'||s.phase!=='pack';$('mainAction').textContent=mainLabel();$('mainAction').disabled=mode!=='playing'||selected==='cargo'&&s.phase==='ride';document.querySelector('[data-key="down"]').disabled=selected!=='cargo'||s.phase!=='pack';document.querySelector('[data-key="up"]').disabled=selected==='beat'||selected==='cargo'&&s.phase!=='pack'}
function onKey(k){if(mode!=='playing')return;E.action(s,k);save();hud()}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.04,Math.max(0,(t-(last||t))/1000));last=t;if(mode!=='paused')clock+=dt;const pad=controller?.poll();A?.status($('padStatus'),pad);if(pad?.pressed.pause&&!document.hidden){if(['ready','over'].includes(mode))begin();else pause()}
 if(mode==='playing'){const held=k=>keys.has(k)||[...touch.values()].includes(k)||pad?.held[k];if(pad)for(const k of ['left','right','up','down','main','rotate','discard'])if(pad.pressed[k])onKey(k);for(const k of ['left','right','up','down']){if(held(k)){repeat[k]=(repeat[k]||0)+dt;if(repeat[k]>=.21){repeat[k]=.09;if(selected==='blocks'||selected==='cargo'&&s.phase==='pack')onKey(k)}}else repeat[k]=0}
 E.tick(s,{left:held('left'),right:held('right')},dt);for(const v of s.events.splice(0))beep(v);save();const msg=s.noticeTime>0?s.notice:'';if(msg!==notice){notice=msg;$('toast').textContent=msg;$('toast').hidden=!msg}if(s.status!=='play')finish();hud()}
 draw();}
const mapping={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',' ':'main',j:'main',r:'rotate',x:'discard',p:'pause',Escape:'pause'};
window.addEventListener('keydown',e=>{const k=mapping[e.key.length===1?e.key.toLowerCase():e.key];if(!k||mode==='ready'||mode==='over'||e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('input,select,textarea,a,[contenteditable=true]')||(e.target?.tagName==='BUTTON'&&e.key===' '))return;e.preventDefault();if(k==='pause'){if(!e.repeat)pause();return}if(mode!=='playing')return;if(!e.repeat){keys.add(k);onKey(k)}});
window.addEventListener('keyup',e=>keys.delete(mapping[e.key.length===1?e.key.toLowerCase():e.key]));
for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();if(mode!=='playing'||b.disabled)return;b.setPointerCapture?.(e.pointerId);touch.set(e.pointerId,b.dataset.key);b.classList.add('active');onKey(b.dataset.key)});const release=e=>{touch.delete(e.pointerId);if(![...touch.values()].includes(b.dataset.key))b.classList.remove('active');if(mode==='playing')canvas.focus()};for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,release);b.addEventListener('click',e=>{if(e.detail===0){onKey(b.dataset.key);if(mode==='playing')canvas.focus()}})}
// For cargo placement, touching the rack sets the cell position; space or the button confirms.
canvas.addEventListener('pointerdown',e=>{if(mode!=='playing')return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 if(selected==='blocks'){s.col=E.clamp(Math.floor((x-196)/44),0,9)}
 if(selected==='cargo'){if(s.phase==='ride'&&x<410)s.lane=E.clamp(Math.floor((x-38)/110),0,2);else if(s.phase==='pack'&&x>425){const a=E.size(s.pack.cells);s.cx=E.clamp(Math.floor((x-460)/51),0,6-a.w);s.cy=E.clamp(Math.floor((y-115)/51),0,4-a.h)}}
 if(selected==='beat'){s.lane=E.clamp(Math.round((x-280)/140),0,2);onKey('main')}canvas.focus()});
for(const b of document.querySelectorAll('[data-mode]'))b.addEventListener('click',()=>{if(selected!==b.dataset.mode)choose(b.dataset.mode)});
$('daily').onclick=()=>{if(!A)return;save();s.score=0;daily=!daily;dailyDay=A.day();$('daily').setAttribute('aria-pressed',String(daily));$('daily').textContent=daily?'Repte activat · avui':'Activa el repte';prevHud='';renderRecords();hud()};$('start').onclick=()=>mode==='paused'?pause():begin();$('restart').onclick=begin;$('pause').onclick=pause;$('sound').onclick=()=>{sound=!sound;$('sound').textContent='So: '+(sound?'ON':'OFF');$('sound').setAttribute('aria-pressed',String(sound));if(sound)beep('good');if(mode==='playing')canvas.focus()};
window.addEventListener('blur',()=>{if(mode==='playing')pause();else clear()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')pause()});choose(initial);renderRecords();requestAnimationFrame(loop);
})();
