(() => {
'use strict';
const E=window.BikeAdventure,R=window.PedalQuestRider,$=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d'),preview=$('avatarPreview'),pc=preview.getContext('2d');
const W=960,H=500,SAVE='bicipark.pedalquest.v1',keys=new Set(),holds=new Map();let s=null,paused=false,frame=0,last=0,clock=0,saveClock=0,lastNotice='',audio=null,sound=false,jumpQueued=false,drawTime=0,rideMotion={},previewMode='walk',lastPreview=0,arrowJump=false;
try{arrowJump=localStorage.getItem('pedalquest.arrowJump')==='true'}catch{}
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
function ground(c,zone,cam){
 const p=colors[zone],pts=[];for(let x=-10;x<=W+10;x+=5)pts.push([x,E.terrain(zone,x+cam)]);
 const strip=(a,b,color)=>poly(c,[...pts.map(([x,y])=>[x,y+a]),...pts.map(([x,y])=>[x,y+b]).reverse()],color);
 const trace=(depth,color,width)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y+depth):c.moveTo(x,y+depth));c.strokeStyle=color;c.lineWidth=width;c.stroke()};
 poly(c,[...pts.map(([x,y])=>[x,y-92]),[W+20,H],[-20,H]],p.dirt);
 strip(-92,-32,zone===0?'#687d89':zone===1?'#658762':'#8abaad');strip(-32,40,p.road);strip(40,102,zone===0?'#475e69':zone===1?'#718b5b':'#c6af82');
 trace(-92,p.trim,4);trace(-32,'#d7e4ca99',2);trace(40,'#d7e4ca99',2);trace(102,p.trim,3);
 for(let i=Math.floor(cam/86)-1;i<Math.floor((cam+W)/86)+2;i++){let x=i*86-cam,y=E.terrain(zone,x+cam);line(c,x,y+21,x+30,E.terrain(zone,x+cam+30)+21,'#f3dfa688',3);line(c,x,y-64,x+15,E.terrain(zone,x+cam+15)-64,'#e1edf844',2);line(c,x,y+72,x+15,E.terrain(zone,x+cam+15)+72,'#e1edf844',2)}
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
function houseDraw(c,zone,cam){
 const h=E.homeFor(zone),x=h.x-cam,y=E.terrain(zone,h.x)+h.depth;
 if(x<-150||x>W+150)return;
 c.save();c.translate(x,y-30);const wall=['#dcb88a','#b68959','#e3e1cf'][zone],roof=['#a6534c','#345f58','#5794a1'][zone];
 ellipse(c,4,0,85,11,'#172a3544');rect(c,-69,-87,138,87,wall);poly(c,[[-80,-86],[0,-142],[80,-86]],roof,'#263d48',3);
 rect(c,42,-126,14,32,roof);rect(c,-68,-9,136,9,'#806d5d');rect(c,-12,-56,30,56,'#384b55');round(c,-8,-51,22,51,3,'#765646');
 ellipse(c,9,-23,2.4,2.4,'#e7c479');for(const off of [-56,29]){round(c,off,-68,24,29,2,'#ffdf9b','#765f58');line(c,off+12,-67,off+12,-40,'#826a5c',2);line(c,off,-54,off+24,-54,'#826a5c',2)}
 rect(c,-60,-34,29,5,'#527c66');rect(c,27,-34,28,5,'#527c66');round(c,-30,-105,60,15,4,'#346278');label(c,'CASA TEVA',0,-94,'#e7fbff',10);ellipse(c,-24,-48,4,5,'#fff0b8');
 c.restore();ellipse(c,x,y,27,9,'#1c3038aa','#8ecaff',2);line(c,x,y-4,x,y-24,'#8ecaff',2);label(c,'CASA · E',x,y-28,'#d7efff',11);
}
function nightOverlay(c,zone,cam){
 const d=E.darkness(s);if(d<=0)return;rect(c,0,0,W,H,'rgba(13,25,66,'+d+')');
 if(d>.15){const alpha=Math.min(1,d*1.6);c.save();c.globalAlpha=alpha;for(let i=0;i<38;i++){const x=hash(i+201)*W,y=35+hash(i+407)*140;ellipse(c,x,y,i%6===0?1.8:1,1,'#e1e9fa')}
 const mx=W*.74-cam*.035;ellipse(c,mx,100,35,35,'#f2edbd');ellipse(c,mx+13,88,32,32,'#182a59');
 const start=Math.floor(cam/210)-1;for(let i=start;i<start+8;i++){const x=i*210-cam,y=E.terrain(zone,i*210)-74;let glow=c.createRadialGradient(x,y,3,x,y,60);glow.addColorStop(0,'#ffde8e75');glow.addColorStop(1,'#ffde8e00');ellipse(c,x,y,60,53,glow);ellipse(c,x,y,5,4,'#ffe9a8')}
 const h=E.homeFor(zone),hx=h.x-cam,hy=E.terrain(zone,h.x)+h.depth-84;const glow=c.createRadialGradient(hx,hy,8,hx,hy,80);glow.addColorStop(0,'#ffcf825e');glow.addColorStop(1,'#ffbf6a00');ellipse(c,hx,hy,80,68,glow);c.restore()}
}
function drawHome(){
 const c=$('homeScene').getContext('2d'),t=E.timeOf(s),night=E.darkness(s)>.35,theme=['#cc9e68','#a57b58','#a4c8c3'][s.zone];
 const g=c.createLinearGradient(0,0,0,300);g.addColorStop(0,'#25424f');g.addColorStop(1,'#587478');rect(c,0,0,640,300,g);poly(c,[[0,230],[640,230],[640,300],[0,300]],'#6c5546');for(let i=0;i<8;i++)line(c,320+(i-4)*55,230,320+(i-4)*112,300,'#92755e',2);
 round(c,34,32,185,118,5,'#152c42','#b8ddd8');rect(c,42,40,169,102,night?'#192d57':'#7fc5e1');ellipse(c,172,67,18,18,night?'#f3edc1':'#fff0ac');poly(c,[[42,142],[42,104],[91,69],[153,131],[211,95],[211,142]],night?'#273a56':'#557c80');line(c,125,40,125,142,'#c7dee1',5);line(c,42,92,211,92,'#c7dee1',5);
 rect(c,271,115,244,112,'#314450');round(c,255,162,291,76,15,'#b1d1cb','#223a49');round(c,277,141,74,40,13,'#fff2d6');round(c,354,155,190,83,12,theme);rect(c,264,238,12,22,'#1f3540');rect(c,515,238,12,22,'#1f3540');line(c,365,169,365,231,'#f5e1bd',4);
 rect(c,552,179,54,60,'#a67a55');round(c,550,175,59,12,4,'#c3a580');line(c,580,176,580,121,'#e6cc9d',4);poly(c,[[558,134],[600,134],[595,108],[565,108]],'#ffda87');ellipse(c,580,137,35,22,'#ffda8727');
 c.save();c.translate(120,226);c.scale(1.05,1.05);bikeDraw(c,E.bike(s).color,0);c.restore();ellipse(c,119,255,78,8,'#12233344');
 round(c,306,25,143,64,5,'#213746','#7c9f9e');label(c,'PEDAL QUEST',377,50,'#c1f292',15);label(c,'DIA '+t.day+' · '+t.label,377,71,'#e4f2e8',13);label(c,'EL TEU REFUGI',17,286,'#fff1c8',11,'left');
}
function signs(c,zone,cam,t){const z=E.ZONES[zone],gx=z.garage-cam,gy=E.terrain(zone,z.garage);garageDraw(c,gx,gy-83);ellipse(c,gx,gy,30,9,'#17313caa','#b9ed56',2);line(c,gx,gy-9,gx,gy-27,'#b9ed56',3);label(c,'TALLER',gx,gy-34,'#e1f6b6',12);const flag=z.goal-cam,fy=E.terrain(zone,z.goal);line(c,flag,fy,flag,fy-103,'#293d43',5);for(let a=0;a<5;a++)for(let b=0;b<3;b++)rect(c,flag+a*10,fy-101+b*10,10,10,(a+b)%2?'#f5edd3':'#243238');label(c,'META',flag,fy-115,'#fff6dd',14);
 for(const r of z.ramp){let x=r-cam,y=E.terrain(zone,r);poly(c,[[x-9,y-20],[x+9,y-20],[x,y-32]],'#ffe0a6');}
 for(const h of z.hazards){if(s.hit.has(h))continue;let x=h-cam,y=E.terrain(zone,h);if(zone===0){poly(c,[[x-13,y],[x+13,y],[x+7,y-28],[x-7,y-28]],'#f8704c','#5e3d37',2);rect(c,x-11,y-13,22,6,'#f9dfaf')}else{ellipse(c,x,y-9,15,12,'#62594b','#322e29',2);line(c,x-7,y-16,x+5,y-12,'#d5bb94',2)}}
 for(const coin of E.coinsFor(zone)){if(s.collected.has(coin.id)||coin.x<cam-25||coin.x>cam+W+25)continue;const x=coin.x-cam,y=coin.y+Math.sin(t*5+coin.x)*4,w=8+4*Math.abs(Math.sin(t*3+coin.x));ellipse(c,x,y,w,12,'#ffce5b','#77582b',2);ellipse(c,x,y,w*.55,8,null,'#fff2b5',1.5);label(c,'✦',x,y+4,'#a67a29',9)}
}
function deliveryMarker(c,zone,cam){
 if(s.delivered.includes(zone))return;
 const d=E.deliveryFor(zone),p=s.carrying?d.drop:d.pickup,x=p.x-cam,y=E.terrain(zone,p.x)+p.depth;
 if(x<-60||x>W+60)return;
 const color=s.carrying?'#5ad8ff':'#ffe177';ellipse(c,x,y,27,10,'#142d37aa',color,2);
 line(c,x,y-5,x,y-40,color,3);round(c,x-13,y-43,26,23,5,color,'#233c49');label(c,s.carrying?'✓':'▣',x,y-27,'#153343',17);label(c,s.carrying?'ENTREGA':'RECOLLIDA',x,y-51,'#fff5d5',12);
}
function minimap(c,zone){
 const z=E.ZONES[zone],d=E.deliveryFor(zone),x=708,y=58,w=230,h=85;
 round(c,x,y,w,h,8,'#10232ee8','#7295a0');label(c,'MAPA · '+z.name.toUpperCase(),x+10,y+13,'#c7dee5',9,'left');
 const mx=p=>x+12+(w-24)*p/z.goal,my=p=>y+22+(h-42)*(p-E.DEPTH.min)/(E.DEPTH.max-E.DEPTH.min);
 rect(c,x+10,y+19,w-20,h-36,'#36545e');line(c,x+10,my(-30),x+w-10,my(-30),'#7a9fa1',1);line(c,x+10,my(40),x+w-10,my(40),'#7a9fa1',1);
 const marker=(p,color)=>ellipse(c,mx(p.x),my(p.depth),3.7,3.7,color,'#13232e',1);
 if(s.mode==='walk')marker(s.parked,'#e4e6ed');marker(E.homeFor(zone),'#8ecaff');marker({x:z.garage,depth:0},'#b9ed56');marker({x:z.goal,depth:0},'#fff');
 if(!s.delivered.includes(zone))marker(s.carrying?d.drop:d.pickup,s.carrying?'#5ad8ff':'#ffe177');
 ellipse(c,mx(s.x),my(s.depth),5,5,'#ff746f','#fff',1.5);label(c,'● TU',x+8,y+h-5,'#ff746f',8,'left');label(c,'● CASA',x+40,y+h-5,'#8ecaff',8,'left');label(c,'● TALLER',x+83,y+h-5,'#b9ed56',8,'left');label(c,s.carrying?'● ENTREGA':'● PAQUET',x+133,y+h-5,s.carrying?'#5ad8ff':'#ffe177',8,'left');label(c,'● META',x+193,y+h-5,'#fff',8,'left');
}
function world(){if(!s)return;let cam=Math.max(0,Math.min(E.ZONES[s.zone].goal-W+120,s.x-240));ctx.clearRect(0,0,W,H);background(ctx,s.zone,cam,drawTime);ground(ctx,s.zone,cam);signs(ctx,s.zone,cam,drawTime);deliveryMarker(ctx,s.zone,cam);houseDraw(ctx,s.zone,cam);nightOverlay(ctx,s.zone,cam);
 const p=s.x-cam,y=E.terrain(s.zone,s.x)+s.depth,depthScale=1+s.depth*.0015,moving=E.speedOf(s)>2,vert=Math.abs(s.sideV)>25&&Math.abs(s.sideV)>Math.abs(s.v);
 ellipse(ctx,p,y+6,(s.mode==='ride'?48:17)*depthScale,6,'#0e202c55');
 if(s.mode==='walk'){const bx=s.parked.x-cam,by=E.terrain(s.zone,s.parked.x)+s.parked.depth;ctx.save();ctx.translate(bx,by-24);bikeDraw(ctx,E.bike(s).color);ctx.restore();label(ctx,'BICICLETA',bx,by-83,'#fcf5dd',13);ellipse(ctx,bx,by-63,12,12,'#a9ec54');label(ctx,'E',bx,by-59,'#223523',12);ctx.save();ctx.translate(p,y-s.air);ctx.scale(depthScale*(vert?.78:1),depthScale);R.draw(ctx,s.profile,s.distance/13,'walk',s.dir,{moving,speed:E.speedOf(s),airborne:s.air>0});ctx.restore()}
 else{const hillSlope=(E.terrain(s.zone,s.x+30)-E.terrain(s.zone,s.x-30))/60;
 ctx.save();ctx.translate(p,y-24*depthScale-s.air);ctx.rotate(s.air>0?s.angle:vert?0:Math.atan(hillSlope));ctx.scale(s.dir*depthScale*(vert?.62:1),depthScale);bikeDraw(ctx,E.bike(s).color,s.distance/18);R.draw(ctx,s.profile,s.distance/18,'ride',1,{...rideMotion,speed:E.speedOf(s),airborne:s.air>0,moving});ctx.restore();}
 if(s.flash>0){rect(ctx,0,0,W,H,'rgba(239,93,76,'+Math.min(s.flash,.18)+')')}
 minimap(ctx,s.zone);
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
function halt(){clearInputs();if(s){s.v=0;s.sideV=0}}
function clearInputs(){keys.clear();holds.clear();jumpQueued=false;document.querySelectorAll('.control-group .active').forEach(e=>e.classList.remove('active'))}
function zoneButtons(){let host=$('zones');host.replaceChildren();E.ZONES.forEach((z,i)=>{const b=document.createElement('button');b.type='button';b.disabled=i>s.unlocked;b.setAttribute('aria-current',String(i===s.zone));b.textContent=(s.completed.includes(i)?'✓ ':i>s.unlocked?'🔒 ':'')+z.name;const d=document.createElement('small');d.textContent=s.completed.includes(i)?'Completada':i>s.unlocked?'Completa el món anterior':'Disponible';b.append(d);b.onclick=()=>{if(E.travel(s,i)){closeDialog($('complete'));clearInputs();zoneButtons();save();world();updateHud()}};host.append(b)})}
function begin(continueGame=false){let existing=readSave();s=E.create(getProfile(),continueGame&&existing?existing:{});$('setup').hidden=true;$('play').hidden=false;$('pause').disabled=false;paused=false;clearInputs();zoneButtons();save();last=0;updateHud();world();canvas.focus();}
function updateHud(){const t=E.timeOf(s);$('clock').textContent=(t.night?'☾':'☀')+' Dia '+t.day+' · '+t.label;$('timePhase').textContent=t.night?'Nit':t.hour<12?'Matí':t.hour<18?'Tarda':'Vespre';$('energy').textContent=Math.round(s.energy)+'%';$('energyBar').style.width=s.energy+'%';$('energyBar').style.background=s.energy<15?'#eea364':'#b9ed56';$('daily').textContent=s.rewardDay===t.day?'✓ Completat':Math.floor(s.dailyDistance)+' / 600 m';$('parkBike').disabled=s.air>0||s.homeOpen||s.garageOpen||s.finished||paused||(s.mode==='walk'&&!E.nearPoint(s,s.parked,70,36));$('parkBike').textContent=s.mode==='ride'?'🚲 Baixa de la bici':'🚲 Puja a la bici';const z=E.ZONES[s.zone];$('zoneName').textContent=z.name;$('speed').textContent=Math.round(E.speedOf(s)/8);$('coins').textContent=s.coins;$('integrity').textContent=s.integrity+'%';$('integrityBar').style.width=s.integrity+'%';$('integrityBar').style.background=s.integrity<35?'#f07567':'#b9ed56';$('points').textContent=s.score.toLocaleString('ca-ES');$('progressBar').style.width=(s.x/z.goal*100)+'%';
 $('mission').textContent=s.mode==='walk'?'MISSIÓ 01 · Troba la bicicleta':s.finished?'MISSIÓ COMPLETADA':s.carrying?'REPARTIMENT · Porta el paquet al punt blau':s.delivered.includes(s.zone)?'REPARTIMENT FET · Explora o ves a la meta':'EXPLORA · Recull el paquet groc o ves a la meta';
 $('speedHint').textContent=s.mode==='walk'?'A peu':E.bike(s).name+(s.air>0?' · A l’aire':s.sideV<-15?' · ↑ Amunt':s.sideV>15?' · ↓ Avall':s.dir<0?' · ← Esquerra':' · → Dreta');
 const action=E.target(s),labels={home:'E · Entra a casa',bike:'E · Recull la bicicleta',garage:'E · Entra al taller','delivery-pickup':'E · Recull el paquet','delivery-drop':'E · Entrega el paquet'};
 $('repairHelp').disabled=s.mode!=='ride'||s.air>0||s.finished||paused||s.garageOpen||s.homeOpen;$('repairHelp').textContent=s.integrity<100?'🔧 Reparar bici · '+s.integrity+'%':'🔧 Reparar bici';
 const b=$('interact');b.hidden=!action||paused;b.textContent=labels[action]||'E · Interactua';let note=s.noticeTime>0?s.notice:'';if(note!==lastNotice){$('toast').textContent=note;lastNotice=note}

}
function shop(){const host=$('bikes');host.replaceChildren();host.hidden=s.roadside;$('upgrade').hidden=s.roadside;$('garageKicker').textContent=s.roadside?'ASSISTÈNCIA MECÀNICA':'PIT STOP · TALLER';$('garageTitle').textContent=s.roadside?'Repara la bicicleta.':'Fes-la teva.';for(const b of s.roadside?[]:E.BIKES){const button=document.createElement('button');button.type='button';button.className='bike-card';button.setAttribute('aria-pressed',String(s.bike===b.id));button.disabled=!s.owned.includes(b.id)&&s.coins<b.price;const icon=document.createElement('span');icon.className='bike-icon';icon.textContent='🚲';icon.style.color=b.color;const title=document.createElement('span');title.textContent=b.name;const price=document.createElement('small');price.textContent=s.bike===b.id?'Equipada':s.owned.includes(b.id)?'Equipa':'⬢ '+b.price;button.append(icon,title,price);button.onclick=()=>{if(E.service(s,b.id)){blip(540);save();shop()}};host.append(button)}
 $('garageInfo').textContent='⬢ '+s.coins+' monedes · Estat '+s.integrity+'% · Nivell '+s.upgrade+'/3';$('repair').textContent=s.integrity===100?'Bici al 100%':'Repara al 100% · Gratis';$('repair').disabled=s.integrity===100;$('upgrade').textContent=s.upgrade===3?'Nivell màxim':'Millora · ⬢ '+(25+20*s.upgrade);$('upgrade').disabled=s.upgrade===3||s.coins<25+20*s.upgrade;$('garageMessage').textContent=s.notice;}
function interact(){if(!s||paused||s.finished)return;const result=E.interact(s);if(result==='garage'){shop();showDialog($('garage'))}if(result==='home'){updateHome();showDialog($('homeDialog'))}if(result){save();blip(520);updateHud();if(result!=='garage'&&result!=='home')canvas.focus()}}
function updateHome(){const t=E.timeOf(s);$('homeTitle').textContent=E.homeFor(s.zone).name;$('homeInfo').textContent='Dia '+t.day+' · '+t.label+' · Energia '+Math.round(s.energy)+'% · '+s.nights+' nits descansades';$('homeMessage').textContent=s.notice;drawHome();}
function leaveHome(){s.homeOpen=false;closeDialog($('homeDialog'));last=0;clearInputs();save();canvas.focus();updateHud();}
function parkBike(){if(s&&!paused&&E.toggleBike(s)){save();clearInputs();updateHud();world();blip(420);canvas.focus()}}
$('parkBike').onclick=parkBike;$('closeHome').onclick=leaveHome;$('leaveHome').onclick=leaveHome;$('sleep').onclick=()=>{if(E.homeAction(s,'sleep')){save();updateHome();updateHud();world();blip(530)}};$('saveHome').onclick=()=>{if(E.homeAction(s,'save')){save();updateHome();blip(540)}};$('homeDialog').addEventListener('cancel',e=>{e.preventDefault();leaveHome()});
function finish(){if($('complete').open)return;halt();save();zoneButtons();$('summary').textContent=s.score.toLocaleString('ca-ES')+' punts · '+s.tricks+' voltes completades · '+s.coins+' monedes.';$('next').hidden=s.zone>=E.ZONES.length-1;$('next').textContent='Següent món: '+(E.ZONES[s.zone+1]?.name||'');showDialog($('complete'));blip(780)}
function blip(freq){if(!sound)return;try{audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';o.frequency.setValueAtTime(freq,audio.currentTime);g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.13);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.15)}catch{}}
function step(t){frame=requestAnimationFrame(step);drawTime=t/1000;if(!s||paused||$('setup').hidden===false){last=t;if(!$('setup').hidden&&t-lastPreview>45){previewAvatar(t);lastPreview=t;}return}const dt=Math.min(.05,Math.max(0,(t-(last||t))/1000));last=t;clock+=dt;
 if(!s.garageOpen&&!s.homeOpen&&!s.finished){const held=k=>[...holds.values()].includes(k);const input=E.controls(keys,held,jumpQueued,arrowJump);rideMotion={braking:input.brake||(s.air===0&&((input.left&&s.dir>0)||(input.right&&s.dir<0))),accelerating:input.accel||input.left||input.right||input.up||input.down};jumpQueued=false;const coins=s.coins,air=s.air;E.tick(s,input,dt);if(s.coins>coins)blip(760);if(!air&&s.air)blip(270);saveClock+=dt;if(saveClock>=4){save();saveClock=0}}
 world();updateHud();if(s.finished)finish();}
$('setup').addEventListener('change',previewAvatar);for(const b of document.querySelectorAll('[data-preview-mode]'))b.onclick=()=>{previewMode=b.dataset.previewMode;for(const x of document.querySelectorAll('[data-preview-mode]'))x.setAttribute('aria-pressed',String(x===b));previewAvatar()};$('start').onclick=()=>{if(!readSave()||confirm('Començar una partida nova? La progressió anterior se substituirà.'))begin(false)};$('continue').onclick=()=>begin(true);$('interact').onclick=interact;$('jump').onclick=e=>{if(e.detail===0)jumpQueued=true};$('jump').addEventListener('pointerdown',e=>{e.preventDefault();jumpQueued=true});for(const b of document.querySelectorAll('[data-hold]')){const release=e=>{holds.delete(e.pointerId);if(![...holds.values()].includes(b.dataset.hold))b.classList.remove('active');if(!s?.garageOpen&&!s?.homeOpen&&!paused)canvas.focus()};b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);holds.set(e.pointerId,b.dataset.hold);b.classList.add('active')});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,release);b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();holds.set('keyboard-'+b.dataset.hold,b.dataset.hold);b.classList.add('active')}});b.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();holds.delete('keyboard-'+b.dataset.hold);b.classList.remove('active')}})}
function pause(){if(!s||s.finished||s.garageOpen||s.homeOpen)return;paused=true;showDialog($('pauseDialog'))}
function resume(){paused=false;closeDialog($('pauseDialog'));last=0;clearInputs();canvas.focus()}
function setup(){save();paused=true;closeDialog($('pauseDialog'));$('play').hidden=true;$('setup').hidden=false;$('pause').disabled=true;previewAvatar()}
$('pause').onclick=pause;$('resume').onclick=resume;$('returnSetup').onclick=setup;$('changeAvatar').onclick=setup;$('sound').onclick=()=>{sound=!sound;$('sound').textContent='So: '+(sound?'ON':'OFF');$('sound').setAttribute('aria-pressed',String(sound));if(sound)blip(420);if(s&&!paused&&!s.garageOpen&&!s.homeOpen)canvas.focus()};
$('repairHelp').onclick=()=>{if(s&&!paused&&E.openRepair(s)){shop();showDialog($('garage'));save();updateHud()}};
$('closeGarage').onclick=()=>{s.garageOpen=false;s.roadside=false;closeDialog($('garage'));last=0;clearInputs();canvas.focus()};$('repair').onclick=()=>{if(E.service(s,'repair')){save();shop();blip(520)}};$('upgrade').onclick=()=>{if(E.service(s,'upgrade')){save();shop();blip(600)}};
$('freeRoam').onclick=()=>{if(E.freeRoam(s)){closeDialog($('complete'));clearInputs();save();canvas.focus()}};$('next').onclick=()=>{if(E.travel(s,s.zone+1)){closeDialog($('complete'));zoneButtons();save();clearInputs()}};$('replay').onclick=()=>{E.travel(s,s.zone);closeDialog($('complete'));zoneButtons();clearInputs()};
$('garage').addEventListener('cancel',e=>{e.preventDefault();$('closeGarage').click()});$('pauseDialog').addEventListener('cancel',e=>{e.preventDefault();resume()});$('complete').addEventListener('cancel',e=>e.preventDefault());
window.addEventListener('keydown',e=>{if(!s||paused||!$('setup').hidden||s.garageOpen||s.homeOpen||s.finished||/^(INPUT|SELECT|BUTTON|TEXTAREA)$/.test(e.target?.tagName||''))return;let k=e.key.length===1?e.key.toLowerCase():e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','a','d','w','s','j','x','Shift','Control','e','f','Escape'].includes(k)){e.preventDefault();if(E.jumpKey(k,arrowJump)){if(!e.repeat)jumpQueued=true}else if(k==='e'&&!e.repeat)interact();else if(k==='f'&&!e.repeat)parkBike();else if(k==='Escape')pause();else keys.add(k)}});
window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));window.addEventListener('blur',()=>{clearInputs();if(s&&!paused&&!s.garageOpen&&!s.homeOpen&&!s.finished&&!$('play').hidden){save();pause()}});document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInputs();save();if(s&&!paused&&!s.garageOpen&&!s.homeOpen&&!s.finished&&!$('play').hidden)pause()}});window.addEventListener('pagehide',save);
$('arrowJump').checked=arrowJump;$('arrowJump').onchange=e=>{arrowJump=e.target.checked;clearInputs();try{localStorage.setItem('pedalquest.arrowJump',String(arrowJump))}catch{}canvas.focus()};
const old=readSave();if(old){const p=E.avatar(old.profile);for(const [k,v] of Object.entries(p)){const input=document.querySelector('input[name="'+k+'"][value="'+v+'"]');if(input)input.checked=true}$('continue').hidden=false}
previewAvatar();frame=requestAnimationFrame(step);
})();
