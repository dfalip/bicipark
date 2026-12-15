(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.ParkRender=v})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function make(ctx,E){
const {W,H}=E;
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function line(points,c,w=2){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
function circ(x,y,r,c,stroke,w=2){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(c){ctx.fillStyle=c;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function ellipse(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function round(x,y,w,h,r,c,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}}
function poly(points,c,stroke){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
function text(t,x,y,size,c='#fff',align='center',weight=700){ctx.font=weight+' '+size+'px system-ui,sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(t,x,y)}
function grad(x,y,x2,y2,stops){const g=ctx.createLinearGradient(x,y,x2,y2);stops.forEach(([p,c])=>g.addColorStop(p,c));return g}
function glow(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#00000000');rect(x-r,y-r,r*2,r*2,g)}
function bike(x,y,scale,c='#b4ddf7'){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);for(const xx of [-27,27]){circ(xx,0,19,null,c,2);for(let n=0;n<6;n++){const a=n*Math.PI/3;line([[xx,0],[xx+17*Math.cos(a),17*Math.sin(a)]],c,.7)}}line([[-27,0],[-10,-24],[10,0],[-27,0],[-10,-24],[19,-22],[27,0],[10,0],[19,-22],[21,-32]],c,3);line([[-18,-28],[-5,-28]],c,4);line([[15,-32],[29,-32]],c,3);ctx.restore()}
function target(s){
 rect(0,0,W,H,grad(0,0,0,H,[[0,'#1b2435'],[.65,'#384a55'],[1,'#111a26']]));for(let x=0;x<900;x+=75){rect(x,0,4,490,'#1a2c39');rect(x+5,0,1,490,'#556672')}
 for(let y=89;y<465;y+=94){rect(35,y+53,830,8,'#111c25');round(40,y+59,820,5,2,'#506c77');for(let x=65;x<850;x+=74){line([[x,y+66],[x-18,y+96]],'#202e3a',2)}}
 round(20,18,860,48,8,'#101e2c','#51616d');text('BICIPARK · CAMP DE PROVES',45,43,16,'#c7e9ef','left');text('RONDA 0'+s.wave+' / 03',850,43,16,'#ffd182','right');
 for(let i=0;i<11;i++){const x=43+i*81;rect(x,490,40,9,i%2?'#314553':'#b69c58')}rect(0,500,900,60,grad(0,500,0,560,[[0,'#45545a'],[1,'#192634']]));text('TARGET SYSTEM',30,531,13,'#c8dfe2','left');text(s.hits+' / '+s.shots+' · COMBO ×'+s.combo,870,531,14,'#e7dcb6','right');
 const ts=s.phase==='ready'?[{x:210,y:190,r:35,type:'normal',age:1,life:1.9},{x:450,y:280,r:38,type:'gold',age:1,life:1.9},{x:700,y:160,r:34,type:'safe',age:1,life:1.9}]:s.targets;
 for(const t of ts){ctx.save();ctx.translate(t.x,t.y);const a=Math.min(1,t.age*7);ctx.scale(a,a);const c=t.type==='safe'?'#86e9ae':t.type==='gold'?'#fff39c':'#ffb05c';rect(-3,t.r-4,6,24,'#95a8af');glow(0,0,t.r*1.6,c+'35');circ(3,5,t.r+6,'#14202a');circ(0,0,t.r+5,'#182a36','#829da7',3);circ(0,0,t.r,c,'#101c29',2);if(t.type==='rotor'){ctx.save();ctx.rotate(t.age*1.7);for(let n=0;n<4;n++){ctx.rotate(Math.PI/2);round(-8,-t.r-8,16,19,4,'#80dbe2','#c9fbef')}ctx.restore();circ(0,0,t.r*.65,'#203c55','#affff4');circ(0,0,t.r*.33,'#f8de96');circ(0,0,t.r*.14,'#fff')}else if(t.type==='safe'){round(-t.r*.62,-t.r*.62,t.r*1.24,t.r*1.24,5,'#25754c','#e5ffbd');text('✚',0,0,27,'#edffe6')}else{circ(0,0,t.r*.76,'#273b4b');circ(0,0,t.r*.51,c);circ(0,0,t.r*.29,'#253140');circ(0,0,t.r*.12,'#fff8cd');for(let k=0;k<4;k++){let a=k*Math.PI/2;line([[Math.cos(a)*t.r*.76,Math.sin(a)*t.r*.76],[Math.cos(a)*t.r,Math.sin(a)*t.r]],'#263949',2)}}if(t.life<.8)line([[-t.r, -t.r-10],[t.r*t.life/.8,-t.r-10]],'#ff6c7f',3);ctx.restore()}
 const x=s.aimX,y=s.aimY,c=s.flash?'#ffcf8c':'#eafff5';circ(x,y,21,null,c,2);circ(x,y,3,null,c,1.5);for(let k=0;k<4;k++){let a=k*Math.PI/2;line([[x+Math.cos(a)*13,y+Math.sin(a)*13],[x+Math.cos(a)*32,y+Math.sin(a)*32]],c,2)}
 for(let i=0;i<8;i++){round(370+i*20,524,13,17,3,i<s.ammo?'#ffce87':'#435665');}
 if(s.reload>0){round(350,465,200,20,5,'#192831');rect(355,471,190*(1-s.reload/1.1),8,'#ffb15c');text('RECARREGANT',450,450,13,'#fff2bf')}
}
function pinball(s){
 rect(0,0,W,H,grad(0,0,900,H,[[0,'#14152c'],[.5,'#252440'],[1,'#111b36']]));for(let y=0;y<560;y+=28)line([[0,y],[900,y]],'#252a45',1);
 round(194,18,614,530,28,'#171c39','#8b79c9');round(209,34,583,506,17,grad(210,30,780,530,[[0,'#2c4463'],[.48,'#292752'],[1,'#142b43']]),'#d5bcf0');
 for(let i=0;i<8;i++){line([[220+i*70,40],[230+i*70,384]],'#62729645',2)}for(let i=0;i<7;i++)circ(500,252,i*27+28,null,'#7f83cb25',1.5);
 bike(495,214,1.58,'#b59dff4e');text('WHEEL',501,370,38,'#b8bded3d');text('BALL',502,409,38,'#b8bded3d');
 line([[211,384],[352,468]],'#a897f3',10);line([[742,384],[615,468]],'#a897f3',10);line([[211,384],[352,468]],'#fbe5ff',2);line([[742,384],[615,468]],'#fbe5ff',2);
 line([[745,152],[745,449]],'#c5b6fb',7);line([[745,152],[745,449]],'#767cc8',2);line([[210,105],[260,36]],'#b49bdf',8);line([[735,36],[790,85]],'#b49bdf',8);
 for(const q of s.bumpers){const c=q.flash>0?'#fff0ae':'#c6a9ff';glow(q.x,q.y,q.r*2,c+'50');circ(q.x+4,q.y+7,q.r+4,'#14182e');circ(q.x,q.y,q.r,c,'#ffebff',3);circ(q.x,q.y,q.r-9,'#3b3e76','#fff4ff80',3);circ(q.x,q.y,8,c);for(let a=0;a<8;a++){let n=a*Math.PI/4;circ(q.x+Math.cos(n)*(q.r-4),q.y+Math.sin(n)*(q.r-4),2,'#fff')}}
 for(const t of s.targets){round(t.x-14,t.y-19,28,38,5,t.on?'#ffdb72':'#3b4c6a','#f7dec5');text('◆',t.x,t.y,18,t.on?'#372b35':'#c0d0e7')}
 for(const left of [true,false]){const [x,y,bx,by]=E.flipper(s,left);line([[x,y],[bx,by]],'#172437',22);line([[x,y],[bx,by]],'#efe3ff',15);line([[x,y],[bx,by]],'#79cfff',5);circ(x,y,8,'#dad9ff','#4b4c78')}
 rect(760,481,31,43,'#212b44');for(let y=488;y<520;y+=5)line([[763,y],[788,y]],'#dab5fa',2);rect(765,518-s.charge*30,22,6,'#fff1c8');
 const b=s.ball;glow(b.x,b.y,23,'#d7eaff70');circ(b.x+3,b.y+4,b.r,'#142435');circ(b.x,b.y,b.r,grad(b.x-6,b.y-7,b.x+7,b.y+8,[[0,'#fff'],[.45,'#a4d6fa'],[1,'#58698c']]));circ(b.x-3,b.y-4,3,'#fff');
 round(24,68,146,118,12,'#222b43','#536182');text('PUNTS',97,91,14,'#b7b9f4');text(s.score.toLocaleString('ca'),97,133,26,'#ffdc90');text('×'+s.mult,97,163,18,'#c6b8ff');text('BOLES',97,233,13,'#8dcde8');for(let i=0;i<s.balls;i++)circ(65+i*30,261,8,'#c7e7fa','#fff');bike(96,350,1.45,'#a0b7e5');text(s.save>0?'SALVABOLES':'3 DIANES',96,418,13,s.save>0?'#92ffcf':'#ded4fb');text(s.save>0?Math.ceil(s.save)+' s':'BONUS',96,440,13,'#ffdb8d');
}
function human(x,y,dir,pose,skin,shirt,kind='volley'){ctx.save();ctx.translate(x,y);ctx.scale(dir,1);const walk=pose.walk??pose.t??0,step=Math.sin(walk)*10,jump=pose.y>1,atk=pose.attackT>0,block=pose.block;ellipse(0,0,26,6,'#19232b40');ctx.translate(0,-pose.y);const hip=-47,head=-101;const kick=atk&&pose.attack==='kick',punch=atk&&pose.attack==='punch';let legs=kick?[[[0,hip],[16,-62],[63,-63]],[[0,hip],[-12,-22],[-13,0]]]:[[[0,hip],[-12+step,-25],[-14+step*1.7,jump?-7:0]],[[0,hip],[13-step,-23],[14-step*1.7,jump?-8:0]]];for(let j=0;j<2;j++){line(legs[j],'#1b273b',15);line(legs[j],kind==='karate'?shirt:'#243951',10);const q=legs[j][2];line([[q[0]-4,q[1]],[q[0]+8,q[1]]],kind==='karate'?skin:'#fcf1d0',8)}
 round(-17,-83,34,39,9,shirt,'#172a43');if(kind==='karate'){line([[-10,-81],[5,-67],[-4,-53]],'#ffffffa0',2);rect(-17,-53,34,7,'#242b39');line([[1,-50],[9,-42]],'#202936',3)}else{ctx.save();ctx.scale(dir,1);text('BP',0,-65,11,'#fff');ctx.restore()}
 let arms=block?[[[-13,-76],[-2,-60],[15,-80]],[[13,-76],[20,-63],[27,-87]]]:punch?[[[-13,-76],[-3,-60],[9,-82]],[[13,-76],[40,-78],[65,-79]]]:kind==='volley'&&jump?[[[-13,-78],[-22,-99],[-8,-115]],[[13,-78],[24,-103],[36,-116]]]:[[[-13,-76],[-20-step/2,-58],[-11,-49]],[[13,-76],[22+step/2,-61],[27,-54]]];for(const a of arms){line(a,'#182638',11);line(a,skin,7);circ(a[2][0],a[2][1],5,kind==='karate'?'#fcddbc':skin)}
 circ(0,head,13,'#273743');circ(1,head+2,11,skin);poly([[-12,head-3],[-11,head-10],[-3,head-15],[9,head-11],[13,head-4],[5,head-7],[-2,head-4]],'#263044');circ(6,head+1,1.7,'#29222d');
 if(kind==='volley'){line([[-11,head-4],[12,head-4]],'#83dde4',4)}else{line([[-12,head-5],[12,head-5]],shirt,4);line([[-10,head-4],[-20,head+2]],shirt,3)}
 if(pose.flash>0){circ(0,-65,34,null,'#f8eab280',2)}ctx.restore()}
function volley(s){
 rect(0,0,W,H,grad(0,0,0,H,[[0,'#559ed7'],[.56,'#bedfe2'],[.62,'#6cc7cc'],[1,'#e6b678']]));glow(748,66,100,'#ffffb76e');circ(748,66,38,'#ffedab');for(let i=0;i<5;i++){ellipse(85+i*180,70+Math.sin(i)*24,44,12,'#f6fcf5af')}
 poly([[0,205],[105,176],[199,220],[340,164],[470,214],[620,174],[780,205],[900,164],[900,277],[0,277]],'#759f96');
 for(let i=0;i<35;i++){let x=i*27;rect(x,223,19,40,i%4===0?'#698a8b':'#8cb7ae');rect(x+4,229,4,12,'#c9e6d3')}
 for(let i=0;i<6;i++){let x=35+i*165;line([[x,295],[x+12,177]],'#705f4b',9);for(let n=0;n<5;n++)line([[x+12,177],[x+12+Math.cos(n*1.3)*43,177+Math.sin(n*1.3)*25]],'#437f75',9)}
 rect(0,310,900,250,grad(0,310,0,560,[[0,'#eac58b'],[1,'#c78e57']]));poly([[115,327],[785,327],[900,480],[0,480]],'#efd2a5');line([[115,327],[785,327],[900,480],[0,480],[115,327]],'#ffeed7',4);line([[450,327],[450,480]],'#fff8d9',3);for(let i=0;i<60;i++)ellipse((i*137)%900,390+(i*23)%156,2+(i%4),1,'#bb8d6070');
 line([[450,300],[450,479]],'#3c4c56',7);for(let y=302;y<447;y+=14)line([[440,y],[460,y]],'#657b80',1);rect(440,300,20,5,'#f6f7ed');line([[439,300],[439,450]],'#e6eee0',2);line([[461,300],[461,450]],'#e6eee0',2);
 for(let i=0;i<14;i++){const x=54+i*61;circ(x,285,8,i%2?'#cf916a':'#704d3f');round(x-9,293,18,21,5,['#d67664','#527eab','#6e9e84','#e2bf7b'][i%4])}
 rect(0,314,900,8,'#8eaa99');bike(86,365,.65,'#6b8a89');bike(820,364,.65,'#6b8a89');
 human(s.player.x,470,1,s.player,'#e6b58c','#0c859b');human(s.cpu.x,470,-1,s.cpu,'#a66c49','#d4694f');const b=s.ball;ellipse(b.x,470,12,4,'#7d6a4b70');circ(b.x,b.y,b.r,'#fff6d8','#685974',2);ctx.save();ctx.translate(b.x,b.y);ctx.rotate(s.time*3);line([[-10,-8],[0,-2],[11,-8]],'#2b82ad',4);line([[0,-2],[0,13]],'#f4ad62',4);ctx.restore();round(350,19,200,55,14,'#173847ca');text(s.points[0]+'    —    '+s.points[1],450,40,29,'#fff9e8');text('PRIMER A 7 · +2',450,63,10,'#c9f1ea');if(s.serving&&s.wait<=0)text(s.serveSide?'Servei del rival':'ESPAI PER SERVIR',450,110,15,'#174457');
}
function karate(s){
 rect(0,0,W,H,grad(0,0,0,H,[[0,'#1f2938'],[.72,'#493a3c'],[1,'#171b29']]));rect(30,46,840,347,'#6e594b');rect(46,58,808,325,'#d8b287');for(let i=0;i<7;i++){const x=60+i*119;rect(x,62,7,320,'#654b43');rect(x+10,73,100,150,'#e0c59e');for(let y=83;y<215;y+=29)line([[x+10,y],[x+110,y]],'#8f7664',2);for(let a=0;a<4;a++)line([[x+10+a*33,73],[x+10+a*33,223]],'#8f7664',2);rect(x+10,235,100,139,'#bd946e')}
 rect(355,73,190,204,'#5b3736');round(367,84,166,181,4,'#e8c99a');circ(450,154,47,'#d17c61');text('道',450,158,54,'#543f42');text('DOJO CIRCUIT',450,235,14,'#594e41');
 for(let x of [70,830]){rect(x-24,72,48,8,'#241c2c');round(x-20,80,40,70,12,'#d76150','#f6b498');glow(x,114,64,'#ff99583a');for(let y=90;y<144;y+=12)line([[x-17,y],[x+17,y]],'#8b493f',1)}
 rect(0,386,900,174,grad(0,386,0,560,[[0,'#956f52'],[1,'#4d3e40']]));for(let i=0;i<12;i++)line([[i*90-80,386],[i*130-260,560]],'#473b3c70',2);for(let y=400;y<560;y+=32)line([[0,y],[900,y]],'#483b3c80',2);
 poly([[160,407],[740,407],[860,521],[40,521]],'#c1b093','#695348');poly([[175,414],[725,414],[826,512],[74,512]],'#b8c2ad');line([[175,414],[725,414],[826,512],[74,512],[175,414]],'#b05f54',5);line([[450,414],[450,512]],'#8eaa9b',2);
 human(s.player.x,478,s.player.dir,s.player,'#dcac84','#eee4ce','karate');human(s.cpu.x,478,s.cpu.dir,s.cpu,'#a56f50','#435e8e','karate');round(24,16,260,36,8,'#101c2c');round(616,16,260,36,8,'#101c2c');rect(30,22,248*s.player.stamina/100,24,'#79d7b6');rect(622+248*(1-s.cpu.stamina/100),22,248*s.cpu.stamina/100,24,'#e8a37d');text('RESISTÈNCIA',154,34,12,'#203c40');text('RESISTÈNCIA',746,34,12,'#3d3040');round(366,10,168,47,10,'#172637');text(s.points[0]+' : '+s.points[1],450,29,25,'#fff0d4');text(Math.ceil(s.clock)+' s',450,48,11,'#dbd3bc');
}
function draw(s,particles=[]){ctx.clearRect(0,0,W,H);({target,pinball,volley,karate}[s.id])(s);for(const p of particles){ctx.globalAlpha=Math.min(1,p.life/.22);circ(p.x,p.y,Math.max(1,p.size),p.color);ctx.globalAlpha=1}if(s.noticeTime>0&&s.phase==='running'){round(270,78,360,35,10,'#101d2ddd','#e6dac680');text(s.notice,450,95,16,'#fff4d8')}}
return {draw}
}
return {make}
});
