(()=>{'use strict';
const E=window.RetroArcade,$=id=>document.getElementById(id),canvas=$('world'),c=canvas.getContext('2d'),{W,H,clamp}=E;
const A=window.BiciArcade,controller=A?.createController(navigator);let daily=false,dailyDay='';
let selected=new URLSearchParams(location.search).get('game'),course=Number(new URLSearchParams(location.search).get('course'))||0;if(!E.games[selected])selected='express';
let arcade=new URLSearchParams(location.search).get('style')!=='modern';const classic=()=>arcade&&selected!=='fruit';const bestKey=()=>selected+(classic()?':arcade':'');
let s=E.create(selected,42,course,classic()),mode='ready',last=0,clock=0,keys=new Set(),held=new Map(),drag=null,trail=[],notice='',hudKey='',sound=false,audio,best={};
const dailyId=()=> 'retro-arcade:'+bestKey()+':'+course;const bestValue=()=>daily&&A?A.dailyBest(localStorage,dailyId(),dailyDay):(best[bestKey()]||0);const storage='bicipark.retro-arcade.best.v1';try{const data=JSON.parse(localStorage.getItem(storage)||'{}');for(const id of Object.keys(data))if(Object.keys(E.games).some(g=>id===g||id===g+':arcade'))best[id]=Number.isFinite(data[id])?Math.max(0,data[id]):0}catch{}
const rr=(x,y,w,h,r,fill,stroke)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.4;c.stroke()}};
const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
const line=(x,y,x2,y2,color,width=2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()};
const ell=(x,y,rx,ry,fill,stroke,width=2)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}};
const poly=(p,fill,stroke)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}};
function text(t,x,y,size=16,color='#f1f7ea',align='center',weight='800'){c.font=weight+' '+size+'px system-ui';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(String(t),x,y)}
function gradient(x,y,X,Y,stops){const g=c.createLinearGradient(x,y,X,Y);for(const [n,color] of stops)g.addColorStop(n,color);return g}
function panel(x,y,w,h,title,value,accent='#d7fa9e'){rr(x,y,w,h,10,'#10282ddd','#cbe4bb43');text(title,x+12,y+15,11,'#c0d9cc','left');text(value,x+12,y+40,21,accent,'left')}
function bike(x,y,scale,rotation,color,phase,air=0){
 c.save();c.translate(x,y);c.rotate(rotation);c.scale(scale,scale);
 ell(2,5,29,42,'#0b1d2466');c.translate(0,-air);
 // top-view bicycle, pedals move in opposition, rider leans toward the bars
 for(const yy of [-23,25]){rr(-7,yy-16,14,32,6,'#102027','#9ab8b3');for(let i=0;i<4;i++)line(-5,yy-10+i*6,5,yy-10+i*6,'#4e6268',1)}
 line(0,-23,0,25,color,7);line(-16,-19,16,-19,'#c4dddd',4);line(-15,-20,15,-20,'#243c40',2);
 const a=Math.sin(phase)*13;line(-9,7,-14,13+a,'#bed0e1',7);line(9,7,14,13-a,'#bed0e1',7);line(-14,13+a,-5,15+a,'#253b45',5);line(14,13-a,5,15-a,'#253b45',5);
 rr(-15,-5,30,26,10,color,'#e7fcce');line(-10,-2,-15,-19,'#e3b18c',5);line(10,-2,15,-19,'#e3b18c',5);
 ell(0,-8,11,13,'#edf3dd','#263b42',2);line(-7,-10,7,-10,'#365961',3);c.restore()
}
function city(){
 const pal=[['#426b6d','#729a83'],['#597f93','#7da5a1'],['#33456b','#46536f']][s.course];rect(0,0,W,H,gradient(0,0,0,H,[[0,pal[0]],[1,pal[1]]]));
 const shift=(s.d*4)%150;
 for(let i=-1;i<5;i++){const y=i*150+shift;for(const side of [0,1]){const x=side?755:14;rr(x,y,190,111,6,s.course===2?(side?'#7f6790':'#516c91'):s.course===1?(side?'#d6b37d':'#84bdc0'):side?'#bda184':'#a9c1b3','#567d7c');rect(x+8,y+8,174,10,'#f2dcad');for(let row=0;row<2;row++)for(let col=0;col<3;col++){rr(x+14+col*54,y+27+row*33,37,21,3,'#3c6a77','#e2e0c0')}ell(side?743:217,y+130,18,18,'#285c45');ell(side?743:217,y+123,14,16,'#80ba76')}}
 const cy=442,skew=y=>s.arcade?(cy-y)*.27:0;
 for(const [x,width,color] of [[233,494,'#293d49'],[237,15,'#a7c1b3'],[708,15,'#a7c1b3']])poly([[x+skew(0),0],[x+width+skew(0),0],[x+width+skew(H),H],[x+skew(H),H]],color);
 for(let x of [398,562])for(let y=-60;y<H;y+=64){const a=y+(s.d*4)%64;line(x+skew(a),a,x+skew(a+31),a+31,'#afc3bd75',3);}
 line(254,cy,706,cy,'#bdf689',3);text('ZONA D’ENTREGA',480,cy+39,12,'#d6ffb1');
 const xOf=(x,y=cy)=>480+x*220+(s.arcade?(cy-y)*.27:0);
 for(const o of s.objects){if(o.done)continue;const y=cy-(o.d-s.d)*4;if(y< -50||y>H+50)continue;const x=xOf(o.visualX??o.x,y);if(o.kind==='stop'){
   rr(x-42,y-23,84,46,7,o.urgent?'#ffd27e':'#a5e7a5','#e3ffc8');rect(x-27,y-14,54,26,o.urgent?'#8a573a':'#2d6450');text(o.urgent?'URGENT':'PAQUET',x,y-1,11,'#e9ffd4');ell(x,y+25,7,4,'#9cf27f');if(Math.abs(o.d-s.d)<(s.arcade?24:17)){rr(x-50,y-31,100,62,9,null,'#ffffab');text('ESPAI',x,y-40,13,'#ffffb1')}
 }else if(o.kind==='repair'){rr(x-34,y-19,68,38,8,'#80d0f5','#deffff');text('TALLER',x,y,12,'#183b52')}else{rr(x-23,y-19,46,38,5,o.moving?'#eb7888':'#ef945e','#ffead2');for(let j=-15;j<16;j+=10)line(x+j,y-14,x+j+8,y+12,'#663b34',5)}}
 if(s.arcade){for(const t of s.tosses){const f=t.age/.48,y=cy-(t.d-s.d)*4;const x=xOf(t.from)+(xOf(t.to,y)-xOf(t.from))*f;const yy=cy+(y-cy)*f-Math.sin(f*Math.PI)*90;rect(x-9,yy-7,18,14,t.success?'#fff2ab':'#f48e78');line(x-9,yy,x+9,yy,'#85694b',2);}}
 ell(480+s.x*220,cy+8,27,35,'#14233266');bike(xOf(s.x),cy-3,1.05,0,'#bafd6c',s.d*.28);
 panel(14,14,190,61,'ENTREGUES',s.delivered+' / 12');panel(756,14,190,61,'VELOCITAT',Math.round(s.speed*.55)+' km/h','#ffdf9f');
 const next=E.nextStop(s);if(next){const meters=Math.round(Math.max(0,next.d-s.d)),side=next.x<-.2?'ESQUERRA':next.x>.2?'DRETA':'CENTRE';text('SEGÜENT · '+side+' · '+meters+' m',480,31,15,next.urgent?'#ffdf89':'#eaffad')}else if(s.combo>1)text('COMBO ×'+s.combo,480,30,22,'#eeff99');text(s.courseName.toUpperCase()+' · '+s.urgent+' URGENTS',480,65,13,'#ecf9d7');rr(16,532,928,9,4,'#0a2429');rr(16,532,928*s.d/s.length,9,4,'#c1ee7e');
}
function trackPoint(distance,lane=0){const a=distance/(s.length/2)*Math.PI*2-Math.PI/2;const rx=318+lane*47,ry=170+lane*33;return {x:480+Math.cos(a)*rx,y:280+Math.sin(a)*ry,angle:Math.atan2(Math.cos(a)*ry,-Math.sin(a)*rx)+Math.PI/2}}
function bmx(){
 const pal=[['#719b6b','#365f53'],['#548978','#204f45'],['#354867','#272840']][s.course];rect(0,0,W,H,gradient(0,0,W,H,[[0,pal[0]],[1,pal[1]]]));
 ell(480,280,387,224,'#5c493b','#e9d7a7',3);ell(480,280,374,214,s.course===1?'#a77852':s.course===2?'#687897':'#c49765');ell(480,280,270,123,'#46765a','#f1dcb3',2);ell(480,280,320,170,null,'#e9c38e',2);
 for(let i=0;i<84;i++){const p=trackPoint(i*(s.length/2)/84,-.9),q=trackPoint(i*(s.length/2)/84,.9);if(i%3===0)line(p.x,p.y,q.x,q.y,'#efd9ae25',1)}
 for(let i=0;i<8;i++){const r=s.ramps[i];if(r.done||Math.floor(r.d/(s.length/2))!==Math.min(1,Math.floor(s.d/(s.length/2))))continue;const p=trackPoint(r.d);c.save();c.translate(p.x,p.y);c.rotate(p.angle);rr(-48,-12,96,24,4,'#edcb65','#fff0a2');for(let j=-36;j<=36;j+=15)line(j,-7,j,7,'#a7763d',3);c.restore()}
 for(const pad of s.pads){if(pad.done||Math.floor(pad.d/(s.length/2))!==Math.min(1,Math.floor(s.d/(s.length/2))))continue;const p=trackPoint(pad.d,pad.x);c.save();c.translate(p.x,p.y);c.rotate(p.angle);rr(-18,-13,36,26,5,'#72e3ec','#d6ffff');text('⚡',0,0,16,'#18516b');c.restore()}const start=trackPoint(0);for(let row=0;row<2;row++)for(let col=0;col<10;col++)rect(start.x-10+row*10,start.y-50+col*10,10,10,(row+col)%2?'#1e3434':'#feefc6');
 for(let i=0;i<12;i++){const x=335+(i%4)*95,y=218+Math.floor(i/4)*58;ell(x,y,14,12,'#284e4b77');ell(x-4,y-3,10,10,'#8dba71')}
 text('BMX',480,254,42,'#eff4d9');text('FLOW CIRCUIT',480,288,17,'#e9efc5');text('VOLTA '+Math.min(2,1+Math.floor(s.d/(s.length/2)))+' / 2',480,321,18,'#ffe38e');
 for(const r of s.rivals){const p=trackPoint(r.d,r.lane);bike(p.x,p.y,.72,p.angle,r.color,r.d*.28)}
 const p=trackPoint(s.d,s.x),air=s.jump>0?Math.sin(s.jump/.72*Math.PI)*22:0;bike(p.x,p.y,.93,p.angle+(s.jump>0?s.spin*Math.PI/180:0),'#bcff6e',s.d*.3,air);ell(p.x,p.y-36-air,5,5,'#d8ff93');
 panel(15,15,172,62,'POSICIÓ',E.rank(s)+' / 4','#ffe59c');panel(773,15,172,62,'RESISTÈNCIA',Math.floor(s.energy)+'%');panel(15,480,172,62,'SALTS PERFECTES',s.tricks);panel(773,480,172,62,'TEMPS',s.time.toFixed(1)+' s');
 if(s.boost>0)text('IMPULS!',480,360,19,'#ffdd85');else if(s.draft)text('REBUF!',480,360,19,'#c3f8ee');text(s.courseName+' · '+s.stunts+' girs',480,391,13,'#e5f4de');
}
function bmxArcade(){
 const palettes=[['#345242','#b98650','#d0ad73'],['#224d45','#9d7357','#cda97a'],['#202c46','#67718d','#8f9cb1']],pal=palettes[s.course],cy=438;
 rect(0,0,W,H,pal[0]);const shift=s.d*4%72;
 for(let y=-72;y<H+72;y+=72){const yy=y+shift;for(const side of [-1,1]){const x=480+side*340;rect(x-60,yy,120,8,'#dcb879');rect(x-48,yy+8,12,32,'#543e35');rect(x+36,yy+8,12,32,'#543e35');ell(x+side*75,yy+25,21,21,'#193c36');ell(x+side*75-3,yy+20,16,16,'#658d50')}}
 rect(210,0,540,H,pal[1]);rect(218,0,10,H,pal[2]);rect(732,0,10,H,pal[2]);
 for(let y=-72;y<H+72;y+=72){const yy=y+shift;rect(230,yy,500,13,'#5d4b3925');for(let i=0;i<7;i++)rect(252+i*70+(Math.floor(y/72)%2)*8,yy+25,9,3,'#fff1a62d')}
 const xy=(d,x)=>[480+x*238,cy-(d-s.d)*4];
 for(const h of s.hazards){if(h.done)continue;const [x,y]=xy(h.d,h.x);if(y< -50||y>H+50)continue;poly([[x-26,y+13],[x-19,y-12],[x+5,y-20],[x+23,y-5],[x+28,y+13]],'#635447','#e6cf9c');}
 for(const r of s.ramps){if(r.done)continue;const [,y]=xy(r.d,0);if(y< -30||y>H+30)continue;rect(230,y-14,500,28,'#f2c15d');rect(230,y-14,500,5,'#ffe3a9');for(let x=250;x<730;x+=46)poly([[x-14,y+7],[x,y-9],[x+14,y+7]],'#976337')}
 for(const p of s.pads){if(p.done)continue;const [x,y]=xy(p.d,p.x);if(y< -30||y>H+30)continue;rect(x-33,y-15,66,30,'#5ee0da');text('↑↑',x,y,23,'#174b57')}
 const [,end]=xy(s.length,0);if(end> -40&&end<H+40)for(let j=0;j<2;j++)for(let i=0;i<20;i++)rect(230+i*25,end+j*13,25,13,(i+j)%2?'#182a32':'#fff4cc');
 for(const r of s.rivals){const [x,y]=xy(r.d,r.lane);if(y> -60&&y<H+60)bike(x,y,.83,0,r.color,r.d*.3)}
 const [x,y]=xy(s.d,s.x),air=s.jump>0?Math.sin(s.jump/.72*Math.PI)*48:0;
 if(s.boost>0)for(let i=0;i<7;i++)line(x-30+i*10,y+27,x-30+i*10,y+55+(i%3)*12,'#ffdb72',3);
 bike(x,y,1.03,s.jump>0?s.spin*Math.PI/180:0,'#bcff6e',s.d*.3,air);
 panel(12,12,175,62,'POSICIÓ',E.rank(s)+' / 4','#ffe59c');panel(773,12,175,62,'ENERGIA',Math.floor(s.energy)+'%');text('BMX · '+s.courseName+' · '+s.stunts+' girs',480,28,16,'#fff3d4');text(Math.round(s.d)+' / '+s.length+' m',480,54,12,'#fff3d4');if(s.boost>0)text('TURBO!',480,91,23,'#fff3a1');
 rr(16,538,928,8,3,'#162a32');rr(16,538,928*s.d/s.length,8,3,'#fff0aa');
}
function mountains(){
 const pal=[['#385c87','#a7d2d8','#32745f'],['#285b74','#b9daca','#397151'],['#a95a64','#ffd0ab','#907256']][s.course];rect(0,0,W,H,gradient(0,0,0,H,[[0,pal[0]],[.48,pal[1]],[1,pal[2]]]));
 ell(785,76,39,39,'#ffefd1');
 for(let i=0;i<8;i++){const x=i*155-80;poly([[x,255],[x+70,70+(i*37)%76],[x+160,255]],i%2?'#526d88':'#779ab0');poly([[x+39,145],[x+70,70+(i*37)%76],[x+100,150],[x+70,134]],'#e4eff3')}
 const horizon=193;
 function road(z){const p=clamp(1-z/260,0,1),scale=.10+.90*p*p,y=horizon+367*p*p,center=480+(E.courseX(s.d+z)-E.courseX(s.d))*scale-s.x*50*p;return {y,center,width:410*scale,scale}}
 for(let z=260;z>0;z-=7){const a=road(z),b=road(z-7),t=Math.floor((s.d+z)/14)%2;
  poly([[a.center-a.width,a.y],[a.center+a.width,a.y],[b.center+b.width,b.y],[b.center-b.width,b.y]],t?'#80694d':'#947958');
  poly([[a.center-a.width-7*a.scale,a.y],[a.center-a.width,a.y],[b.center-b.width,b.y],[b.center-b.width-7*b.scale,b.y]],'#e0bd82');poly([[a.center+a.width,a.y],[a.center+a.width+7*a.scale,a.y],[b.center+b.width+7*b.scale,b.y],[b.center+b.width,b.y]],'#e0bd82');
  if(t){line(a.center,a.y,b.center,b.y,'#e7cf973b',Math.max(1,b.scale*3))}
 }
 for(let z=250;z>8;z-=21){const world=s.d+z,p=road(z);for(const side of [-1,1]){const x=p.center+side*(p.width+30*p.scale),height=77*p.scale;poly([[x,p.y-height],[x-23*p.scale,p.y],[x+23*p.scale,p.y]],'#174c4c');poly([[x,p.y-height+15*p.scale],[x-18*p.scale,p.y-6*p.scale],[x+18*p.scale,p.y-6*p.scale]],'#47896c')}}
 for(const o of s.objects.filter(o=>!o.done&&o.d>=s.d&&o.d-s.d<260).sort((a,b)=>b.d-a.d)){
  const p=road(o.d-s.d),x=p.center+o.x*p.width*.82,h=66*p.scale;
  if(o.kind==='gate'){line(x-h*.58,p.y,x-h*.58,p.y-h,'#c8ffb0',Math.max(2,5*p.scale));line(x+h*.58,p.y,x+h*.58,p.y-h,'#c8ffb0',Math.max(2,5*p.scale));rr(x-h*.58,p.y-h,h*1.16,Math.max(3,h*.23),3,'#b7f29c');if(p.scale>.45)text('PORTA',x,p.y-h*.88,12*p.scale,'#24483b')}
  else if(o.kind==='repair'){rr(x-h*.5,p.y-h*.6,h,h*.55,4,'#7bdbf6','#dffffd');text('✚',x,p.y-h*.33,Math.max(10,h*.4),'#275569')}else if(o.kind==='rock'){poly([[x-h*.55,p.y],[x-h*.46,p.y-h*.43],[x+h*.03,p.y-h*.7],[x+h*.5,p.y-h*.38],[x+h*.63,p.y]],'#58626b','#c2c9c5')}
  else{poly([[x-h*.65,p.y],[x+h*.65,p.y],[x+h*.44,p.y-h*.46],[x-h*.44,p.y-h*.46]],'#e5bb61','#f7e0a4');line(x-h*.3,p.y-h*.2,x+h*.3,p.y-h*.2,'#775539',3*p.scale)}
 }
 for(const r of s.rivals.filter(r=>r.d>=s.d&&r.d-s.d<260).sort((a,b)=>b.d-a.d)){const p=road(r.d-s.d);bike(p.center+r.lane*p.width*.82,p.y-15*p.scale,Math.max(.16,p.scale),0,r.color,r.d*.3)}const air=s.jump>0?Math.sin(s.jump/.72*Math.PI)*50:0;bike(480+s.x*294,491,1.20,s.arcade&&s.jump>0?s.spin*Math.PI/180:0,'#6fead6',s.d*.3,air);
 if(s.arcade&&s.speed>90){for(let i=0;i<8;i++){const x=i%2?20+i*11:W-20-i*11;line(x,305+(s.d*3+i*35)%190,x+(i%2?18:-18),350+(s.d*3+i*35)%190,'#fff2c975',3)}}
 panel(15,15,180,62,'VELOCITAT',Math.round(s.speed*.65)+' km/h','#baf9ed');panel(765,15,180,62,'PORTES',s.gates+' / '+s.passed);text((s.time+s.penalty).toFixed(1)+' s · '+E.rank(s)+'a',480,31,22,'#fff6cd');text(s.courseName+' · '+s.repairs+' reparacions',480,62,13,'#e9f7e2');rr(16,536,928,9,4,'#0a2429');rr(16,536,928*s.d/s.length,9,4,'#85e6d1');
}
function fruitShape(type,x,y,r,rot,half=0){
 c.save();c.translate(x,y);c.rotate(rot);const f=E.FRUITS[type];
 if(type<0){poly(Array.from({length:24},(_,i)=>{const a=i*Math.PI/12,z=i%2?r:r*.77;return [Math.cos(a)*z,Math.sin(a)*z]}),'#91a2b2','#f0f8fb');ell(0,0,r*.42,r*.42,'#243742','#607483');c.restore();return}
 if(half){c.save();c.beginPath();c.rect(half<0?-r*1.4:0,-r*1.4,r*1.4,r*2.8);c.clip()}
 const g=gradient(-r,-r,r,r,[[0,'#fff4be'],[.24,f.color],[1,type===3?'#186149':f.color]]);c.fillStyle=g;
 c.beginPath();
 if(type===2){c.moveTo(0,-r);c.bezierCurveTo(r*.50,-r,r*.48,-r*.1,r*.88,r*.30);c.bezierCurveTo(r*1.12,r*1.16,-r*1.12,r*1.16,-r*.88,r*.30);c.bezierCurveTo(-r*.48,-r*.1,-r*.50,-r,0,-r)}
 else if(type===4){c.moveTo(0,r);c.bezierCurveTo(-r*1.3,r*.10,-r*1.1,-r*.95,0,-r*.75);c.bezierCurveTo(r*1.1,-r*.95,r*1.3,r*.10,0,r)}
 else c.ellipse(0,0,r,r*(type===3?.83:1),0,0,Math.PI*2);c.fill();c.strokeStyle='#ffffff70';c.lineWidth=1;c.stroke();
 if(type===3){for(let i=-2;i<3;i++){c.beginPath();c.ellipse(i*r*.32,0,r*.12,r*.72,0,0,Math.PI*2);c.fillStyle='#1a7250';c.fill()}}
 if(type===4){for(let i=0;i<9;i++){const a=i*2.4;ell(Math.sin(a)*r*.55,Math.cos(a)*r*.55,1.7,3,'#ffdc77')}}
 if(type!==3){line(0,-r*.85,4,-r*1.13,'#7b593d',4);ell(r*.28,-r*1.05,r*.31,r*.12,'#62b85b')}
 ell(-r*.30,-r*.33,r*.18,r*.11,'#ffffff63');
 if(half){c.restore();ell(half<0?-2:2,0,4,r*.76,f.flesh);line(0,-r*.7,0,r*.7,'#fff3bb',2)}
 c.restore()
}
function fruit(){
 rect(0,0,W,H,gradient(0,0,0,H,[[0,'#4d515d'],[.65,'#243d42'],[1,'#162e32']]));
 for(let i=0;i<3;i++){const x=i*320;rect(x+1,0,318,H,s.cursor===i?'#fee9be12':'#ffffff03');line(x,0,x,H,'#d8eed62a',1)}
 for(let i=0;i<12;i++){const x=i*80;poly([[x,0],[x+80,0],[x+69,37],[x+11,37]],i%2?'#e4b274':'#c86f66')}
 for(let i=0;i<6;i++){const x=8+i*160;rr(x,505,145,43,5,'#977452','#c3a67b');for(let j=0;j<3;j++)line(x+8,515+j*10,x+137,515+j*10,'#5f4938',2)}
 text('AVITUALLAMENT',480,465,16,'#dcecbc');
 const left=345;for(let i=0;i<3;i++){const x=left+i*135,type=s.request[i];rr(x,482,110,63,8,'#1a3034','#cbd5b1');fruitShape(type,x+26,513,17,.1);text(E.FRUITS[type].name,x+53,506,10,'#f5f2d8','left');text(s.order.includes(type)?'✓ LLEST':'PENDENT',x+53,523,10,s.order.includes(type)?'#beffa0':'#fbd298','left')}
 for(const p of s.parts){c.save();c.globalAlpha=clamp(p.life*2,0,1);fruitShape(p.type,p.x,p.y,p.r,p.rot,p.side);c.restore()}
 for(const f of s.objects){fruitShape(f.type,f.x,f.y,f.r,f.rot);if(f.gold){ell(f.x,f.y,f.r+7,f.r+7,null,'#ffe184',3);text('✦',f.x,f.y-f.r-12,16,'#ffe7a4')}}for(const q of s.juice){c.save();c.globalAlpha=clamp(q.life*2,0,1);ell(q.x,q.y,3,3,q.color);c.restore()}
 if(s.combo>1)text('COMBO × '+s.combo,480,69,27,'#ffdf8b');
 panel(12,47,150,61,'FRUITES',s.cuts);panel(798,47,150,61,'CISTELLES',s.baskets,'#ffdfa1');
 for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i];line(a.x,a.y,b.x,b.y,'#ffffa6b5',Math.max(2,8*b.life/.24));line(a.x,a.y,b.x,b.y,'#fff9dc',2)}
}
function draw(){c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.clearRect(0,0,W,H);if(selected==='express')city();else if(selected==='bmx')classic()?bmxArcade():bmx();else if(selected==='ridge')mountains();else fruit();if(s.flash>0)rect(0,0,W,H,'rgba(255,65,80,'+s.flash*.5+')')}
function beep(type){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.value=type==='bad'?145:620;g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.1);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.13)}catch{}}
function save(){if(s.score>bestValue()){if(daily&&A)A.dailySave(localStorage,dailyId(),s.score,dailyDay);else{best[bestKey()]=s.score;try{localStorage.setItem(storage,JSON.stringify(best))}catch{}}}}
function clear(){keys.clear();held.clear();drag=null;trail=[];document.querySelectorAll('.active').forEach(b=>b.classList.remove('active'))}
function overlay(title,description,label,recap=''){$('overlayKicker').textContent=E.games[selected].kicker;$('overlayTitle').textContent=title;$('overlayText').textContent=description;$('start').textContent=label;$('recap').textContent=recap;$('restart').hidden=mode!=='paused';$('overlay').hidden=false}
function choose(id,nextCourse=0){if(!E.games[id])return;save();selected=id;course=E.clamp(Math.floor(Number(nextCourse)||0),0,E.courses[id].length-1);document.body.dataset.game=id;clear();s=E.create(id,43,course,classic());canvas.width=classic()?576:960;canvas.height=classic()?336:560;document.body.classList.toggle('arcade-mode',classic());$('styleSwitch').hidden=id==='fruit';$('styleSwitch').textContent=classic()?'Mode anterior':'Mode arcade';$('coursePanel').hidden=id==='fruit';$('course').replaceChildren(...E.courses[id].map((v,i)=>{const opt=document.createElement('option');opt.value=i;opt.textContent=v.name;return opt}));$('course').value=String(course);mode='ready';last=0;const g={...E.games[id]};if(classic()&&id==='bmx'){g.desc='Cursa de terra amb desplaçament vertical, salts, rivals, obstacles i turbo.';g.brief='Pedala amb ↑, esquiva les roques amb ← → i salta amb Espai. Gira a l’aire per fer trucs i recull els impulsos blaus.';g.goal='Arriba a la meta davant dels tres rivals.';}if(classic()&&id==='ridge'){g.brief+=' Gira a l’aire per fer trucs i supera punts de control.';}document.title=g.name+' · BiciPark Play';$('name').textContent=g.name;$('kicker').textContent=g.kicker;$('description').textContent=g.desc;$('brief').textContent=g.brief;$('goal').textContent=g.goal;$('bindings').replaceChildren();for(const [key,label] of g.controls){const el=document.createElement('div');el.className='binding';const k=document.createElement('kbd'),v=document.createElement('span');k.textContent=key;v.textContent=label;el.append(k,v);$('bindings').append(el)};document.querySelectorAll('button[data-game]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.game===id)));$('action').textContent=id==='express'?'ENTREGA':id==='fruit'?'TALLA':'SALT';$('notice').hidden=true;canvas.setAttribute('aria-label','Escenari de '+g.name);try{history.replaceState(null,'','?game='+id+(course?'&course='+course:'')+(!arcade?'&style=modern':''))}catch{}overlay(g.name,g.brief,'Juga ▶');hudKey='';hud();draw()}
function begin(){clear();dailyDay=A?.day()||'';s=E.create(selected,daily&&A?A.dailySeed(dailyId(),dailyDay):(Date.now()^Math.floor(Math.random()*0xffffffff))>>>0,course,classic());mode='playing';last=0;notice='';$('notice').hidden=true;$('overlay').hidden=true;canvas.focus();hud()}
function pause(){if(mode==='playing'){mode='paused';clear();overlay('Partida pausada','La partida t’espera on l’has deixat.','Continua ▶');hud()}else if(mode==='paused'){mode='playing';last=0;clear();$('overlay').hidden=true;canvas.focus();hud()}}
function finish(){save();mode='over';clear();overlay(s.status==='win'?'Repte completat!':'Final de partida',E.games[selected].name,'Torna a jugar',s.score+' punts · '+E.summary(s));hud();$('start').focus()}
function hud(){let pl='DISTÀNCIA',p=Math.round(s.d||0)+' m',hl='VIDES',h=s.health;if(selected==='express'){pl='ENTREGUES';p=s.delivered+'/12'}if(selected==='bmx'){pl=classic()?'CURSA / POSICIÓ':'VOLTA / POSICIÓ';p=(classic()?Math.round(s.d)+' m':Math.min(2,1+Math.floor(s.d/(s.length/2)))+'/2')+' · '+E.rank(s)+'a';hl='ENERGIA';h=Math.floor(s.energy)+'%'}if(selected==='ridge'){hl='INTEGRITAT';h=s.health+'%'}if(selected==='fruit'){pl='TEMPS';p=Math.ceil(s.remaining)+' s';hl='VIDES'}
 const k=[s.score,pl,p,hl,h,bestValue(),daily,mode,selected].join(':');if(k===hudKey)return;hudKey=k;$('score').textContent=s.score;$('progressLabel').textContent=pl;$('progress').textContent=p;$('healthLabel').textContent=hl;$('health').textContent=h;$('best').textContent=bestValue();$('recordLabel').textContent=daily?'RÈCORD D’AVUI':'RÈCORD';$('daily').disabled=['playing','paused'].includes(mode);$('pause').disabled=mode==='ready'||mode==='over';$('pause').textContent=mode==='paused'?'▶':'Ⅱ';$('pause').setAttribute('aria-label',mode==='paused'?'Continua':'Pausa');for(const b of document.querySelectorAll('[data-key]'))b.disabled=mode!=='playing'||selected==='fruit'&&['up','down'].includes(b.dataset.key)}
function perform(k){if(mode==='playing'){E.action(s,k);save();hud()}}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.04,Math.max(0,(t-(last||t))/1000));last=t;const pad=controller?.poll();A?.status($('padStatus'),pad);if(pad?.pressed.pause&&!document.hidden){if(['ready','over'].includes(mode))begin();else pause()}if(mode==='playing'){const is=k=>keys.has(k)||[...held.values()].includes(k)||pad?.held[k];if(pad){for(const k of ['left','right','main'])if(pad.pressed[k]&&(k==='main'||selected==='fruit'))perform(k)}E.step(s,{left:is('left'),right:is('right'),up:is('up'),down:is('down')},dt);for(const e of s.events.splice(0))beep(e.type);for(const p of trail)p.life-=dt;trail=trail.filter(t=>t.life>0);const msg=s.noticeTime?s.notice:'';if(msg!==notice){notice=msg;$('notice').textContent=msg;$('notice').hidden=!msg}save();if(s.status!=='play')finish();hud()}draw()}
const map={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',' ':'main',j:'main',p:'pause',Escape:'pause'};
window.addEventListener('keydown',e=>{const k=map[e.key.length===1?e.key.toLowerCase():e.key];if(!k||mode==='ready'||mode==='over'||e.ctrlKey||e.metaKey||e.altKey||e.target?.closest?.('input,textarea,select,a,[contenteditable=true]')||(e.target?.tagName==='BUTTON'&&e.key===' '))return;e.preventDefault();if(k==='pause'){if(!e.repeat)pause();return}if(mode!=='playing')return;if(!e.repeat){keys.add(k);if(k==='main'||selected==='fruit')perform(k)}});
window.addEventListener('keyup',e=>keys.delete(map[e.key.length===1?e.key.toLowerCase():e.key]));
for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.addEventListener('pointerdown',e=>{if(mode!=='playing'||b.disabled)return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}held.set(e.pointerId,k);b.classList.add('active');if(k==='main'||selected==='fruit')perform(k)});const release=e=>{held.delete(e.pointerId);if(![...held.values()].includes(k))b.classList.remove('active');if(mode==='playing')canvas.focus()};for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,release);b.addEventListener('click',e=>{if(e.detail===0&&mode==='playing'){if(k==='main'||selected==='fruit')perform(k);else{held.set('access',k);setTimeout(()=>held.delete('access'),150)}canvas.focus()}})}
function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/Math.max(r.width,1),y:(e.clientY-r.top)*H/Math.max(r.height,1)}}
canvas.addEventListener('pointerdown',e=>{if(mode!=='playing'||selected!=='fruit'||drag)return;e.preventDefault();try{canvas.setPointerCapture(e.pointerId)}catch{}const p=point(e);drag={id:e.pointerId,...p};trail=[{...p,life:.24}];canvas.focus()});
canvas.addEventListener('pointermove',e=>{if(mode!=='playing'||selected!=='fruit'||drag?.id!==e.pointerId)return;e.preventDefault();const p=point(e);if(Math.hypot(p.x-drag.x,p.y-drag.y)<2)return;E.cut(s,drag,p);drag={id:e.pointerId,...p};trail.push({...p,life:.24});if(trail.length>24)trail.shift();save();hud()});
function endDrag(e){if(drag?.id!==e.pointerId)return;if(e.type==='pointerup'&&mode==='playing'&&selected==='fruit'){const p=point(e);if(Math.hypot(p.x-drag.x,p.y-drag.y)>=2)E.cut(s,drag,p);save();hud()}drag=null}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,endDrag);
document.querySelectorAll('button[data-game]').forEach(b=>b.onclick=()=>{if(selected!==b.dataset.game)choose(b.dataset.game)});$('styleSwitch').onclick=()=>{arcade=!arcade;choose(selected,course)};$('course').onchange=()=>choose(selected,Number($('course').value));$('daily').onclick=()=>{if(!A)return;save();s.score=0;daily=!daily;dailyDay=A.day();$('daily').setAttribute('aria-pressed',String(daily));$('daily').textContent=daily?'Repte activat · avui':'Activa el repte';hudKey='';hud()};$('start').onclick=()=>mode==='paused'?pause():begin();$('restart').onclick=begin;$('pause').onclick=pause;$('sound').onclick=()=>{sound=!sound;$('sound').textContent='So: '+(sound?'ON':'OFF');$('sound').setAttribute('aria-pressed',String(sound));if(sound)beep('good');if(mode==='playing')canvas.focus()};
window.addEventListener('blur',()=>{if(mode==='playing')pause();else clear()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')pause()});choose(selected,course);requestAnimationFrame(loop)
})();
