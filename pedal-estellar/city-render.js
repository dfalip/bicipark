(function(root){'use strict';
const E=root.PedalCity,W=960,H=540,clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
function make(canvas,map){let c=canvas.getContext('2d');const scene=c,m=map.getContext('2d'),layer=document.createElement('canvas');layer.width=E.W;layer.height=E.H;let cached=false;const reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false;let camX=0,camY=0,t=0;
 const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
 const dot=(x,y,r,fill,stroke,width=1)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}};
 const line=(x,y,X,Y,color,width=2)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const poly=(pts,fill,stroke)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}};
 const label=(txt,x,y,size,color='#e2f5ee',align='center')=>{c.font='800 '+size+'px system-ui';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(txt,x,y)};
 const glow=(x,y,r,color)=>{const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color+'9c');a.addColorStop(1,color+'00');dot(x,y,r,a)};
 function road(x,y,w,h){rect(x,y,w,h,'#233348');rect(x+3,y+3,w-6,h-6,'#293c4b');const horizontal=w>h;const len=horizontal?w:h;for(let i=12;i<len;i+=39){if(horizontal)line(x+i,y+h/2,x+i+21,y+h/2,'#9bbaa449',2);else line(x+w/2,y+i,x+w/2,y+i+21,'#9bbaa449',2)}}
 function tree(x,y,k=0){dot(x+5,y+7,17,'#0c202a88');dot(x,y,16,'#19463f');dot(x-4,y-5,11,k%2?'#37665b':'#27645b');dot(x+3,y-3,6,'#488979')}
 function lamp(x,y){glow(x,y,28,'#ffd5a1');dot(x,y,3,'#ffecbe');line(x,y,x+2,y+9,'#51617c',2)}
 function building(b,i){const {x,y,w,h,tone}=b;rect(x+10,y+13,w,h,'#081827a0');poly([[x,y],[x+w,y],[x+w+8,y+12],[x+8,y+h+12],[x,y+h]],'#253649');const colors=['#395568','#534b63','#304d60'];rect(x,y,w,h,colors[tone]);rect(x+5,y+5,w-10,h-10,'#24394d');rect(x+12,y+12,w-24,h-24,colors[tone]);line(x+6,y+6,x+w-6,y+6,'#7c9caf66',2);line(x+6,y+6,x+6,y+h-6,'#7c9caf66',2);
  for(let j=12;j<w-15;j+=22){rect(x+j,y+h-16,9,5,(i+j)%3?'#e7bb7799':'#5caec799');rect(x+j,y+8,9,4,'#8bdad16b')}rect(x+w*.38,y+h*.34,w*.23,h*.25,'#25364a');rect(x+w*.4,y+h*.36,w*.18,h*.19,'#586b7c');for(let j=0;j<3;j++)line(x+w*.4+3,y+h*.39+j*5,x+w*.58-3,y+h*.39+j*5,'#182c40',1);
 }
 function city(){rect(0,0,E.W,E.H,'#162a34');for(let x=45;x<E.W;x+=32)for(let y=42;y<E.H;y+=32)dot(x,y,1,'#42665f38');
  for(const x of [115,455,1125,1395])road(x,0,110,E.H);for(const y of [185,535,755])road(0,y,E.W,110);
  // Footpaths ring the park and the garage plaza.
  rect(444,542,268,131,'#1c413d');rect(461,552,233,111,'#31594b');for(let i=0;i<8;i++){tree(467+i*30,553+(i%2)*101,i);tree(468+i*30,654-(i%2)*95,i)}line(460,609,705,609,'#689d8b',7);line(510,556,510,660,'#689d8b',7);dot(510,610,27,'#0d3446','#8acfc7',2);dot(510,610,17,'#549aae');glow(510,610,35,'#84ffe0');label('JARDÍ DE LA LLUM',585,641,11,'#b3e1c0');
  // Canal and its safe bridges.
  rect(E.canal.x-7,0,E.canal.w+14,E.H,'#6b8c96');rect(E.canal.x,0,E.canal.w,E.H,'#123b54');
  for(let j=0;j<52;j++){const y=(j*31+t*7)%E.H;line(E.canal.x+9+(j*13)%70,y,E.canal.x+78+(j*13)%70,y+3,'#4488aa6a',2)}
  for(const b of E.bridges){const y=b.y-b.h/2;rect(E.canal.x-12,y,E.canal.w+24,b.h,'#39495b');rect(E.canal.x-8,y+9,E.canal.w+16,b.h-18,'#283d4d');line(E.canal.x-10,y+6,E.canal.x+E.canal.w+10,y+6,'#c7c293',4);line(E.canal.x-10,y+b.h-6,E.canal.x+E.canal.w+10,y+b.h-6,'#c7c293',4);for(let x=E.canal.x+12;x<E.canal.x+E.canal.w;x+=26)line(x,b.y,x+10,b.y,'#c7c29377',2)}
  E.buildings.forEach(building);
  for(let x=40;x<E.W;x+=153){if(x>720&&x<930)continue;lamp(x,190);lamp(x,644);lamp(x,861)}
  for(let y=40;y<E.H;y+=145){lamp(108,y);lamp(1440,y)}
  for(const [x,y] of [[66,91],[72,133],[74,350],[70,695],[66,955],[677,545],[935,625],[1670,500],[1668,548],[1665,996]])tree(x,y,Math.round(x/10));
  // Garage and final hangar: both have unmistakable illuminated doors.
  rect(55,207,78,101,'#182d40');rect(60,213,67,88,'#315568');rect(72,233,45,51,'#192e42');for(let i=0;i<5;i++)line(73,240+i*9,115,240+i*9,'#739395',1);glow(130,264,40,'#8de6bd');label('TALLER',94,222,10,'#b8ffe0');rect(1420,861,130,54,'#2c4156');rect(1429,866,112,42,'#4c687b');rect(1450,868,73,25,'#21364e');label('HANGAR',1486,881,12,'#b4d8ec');
 }
 function marker(p,txt,color,active=true){if(!active)return;const y=p.y;glow(p.x,y,45,color);dot(p.x,y,25,null,color,2);dot(p.x,y,15,null,color+'99',2);poly([[p.x,y-15],[p.x+8,y],[p.x,y+15],[p.x-8,y]],color);label(txt,p.x,y-36,12,color)}
 function car(o,chase,i){const blink=Math.floor(t*5+i)%2===0;c.save();c.translate(o.x,o.y);c.rotate(o.angle);rect(-20,-13,40,26,'#0a1a28');rect(-17,-10,34,20,'#5c687e');rect(-6,-9,16,18,'#162840');rect(-17,-9,5,18,'#293a53');rect(13,-9,6,18,'#9cb3cc');rect(-11,-15,8,4,'#142433');rect(7,-15,8,4,'#142433');rect(-11,11,8,4,'#142433');rect(7,11,8,4,'#142433');if(chase){glow(0,0,36,blink?'#ee8ca6':'#87b6ff');rect(-3,-8,6,16,blink?'#f68bb1':'#9abfff')}c.restore()}
 function rider(s){const p=s.p,pr=s.profile,z=p.z,ang=p.angle;dot(p.x+z*.15,p.y+5+z*.1,17,'#091a2b88');if(z>6)glow(p.x,p.y-z*.52,48,'#83f5de');
  c.save();c.translate(p.x,p.y-z*.52);c.rotate(ang);const pedal=t*10;line(-20,0,20,0,pr.bike,4);for(const x of [-19,19]){rect(x-9,-4,18,8,'#111c32');rect(x-6,-3,12,6,'#849dac');line(x-6+Math.sin(pedal)*4,-3,x-6+Math.sin(pedal)*4,3,'#e1f4ef',1)}line(15,-9,15,9,'#b8d5d9',3);line(-4,-9,4,-9,pr.skin,4);line(-4,9,4,9,pr.skin,4);dot(-2,0,pr.body==='femeni'?8.5:10,pr.jacket);if(pr.length==='llarg'){line(-5,-4,-16,-7,pr.hair,7);line(-5,4,-16,7,pr.hair,7)}dot(5,0,7,pr.skin);dot(3,0,6,pr.hair);line(7,-3,7,3,'#e7f2ef',1.5);dot(-25,0,9,'#184f60','#91f2d5',2);dot(-25,0,6,'#9ef7d0');dot(-23,-2,1.3,'#194551');dot(-23,2,1.3,'#194551');if(z>20){glow(-31,0,36,'#9af6e2');line(-25,0,-42,0,'#a8ffe1a0',3)}c.restore();
  if(p.z>10)label('✦',p.x,p.y-z*.52-25,13,'#b5ffe5')
 }
 function minimap(s){const sx=map.width/E.W,sy=map.height/E.H;m.clearRect(0,0,map.width,map.height);m.fillStyle='#132b3b';m.fillRect(0,0,map.width,map.height);m.fillStyle='#20506b';m.fillRect(E.canal.x*sx,0,E.canal.w*sx,map.height);m.fillStyle='#526878';for(const b of E.bridges)m.fillRect(E.canal.x*sx,(b.y-b.h/2)*sy,E.canal.w*sx,b.h*sy);m.fillStyle='#334a5a';for(const b of E.buildings)m.fillRect(b.x*sx,b.y*sy,b.w*sx,b.h*sy);const mark=(p,col,r)=>{m.fillStyle=col;m.beginPath();m.arc(p.x*sx,p.y*sy,r,0,Math.PI*2);m.fill()};mark(E.garage,'#9ef4ba',4);mark(E.safe,'#70b5a2',4);mark(E.missions[s.mission]||E.dock,'#ffdf92',4);if(s.alert>0)for(const car of s.vehicles)mark(car,'#fb858d',2.5);mark(s.p,'#ecffff',4.5);m.strokeStyle='#c1f3ea60';m.strokeRect(camX*sx,camY*sy,W*sx,H*sy)}
 function farewell(s){const a=c.createLinearGradient(0,0,0,H);a.addColorStop(0,'#10142d');a.addColorStop(1,'#375c78');rect(0,0,W,H,a);for(let i=0;i<95;i++)dot((i*97.61)%W,(i*53.78)%H,i%10?1:2,'#e7f4ff99');for(let j=0;j<4;j++){c.beginPath();for(let x=0;x<=W;x+=16){let y=115+j*26+Math.sin(x*.006+t*.6+j)*34;x===0?c.moveTo(x,y):c.lineTo(x,y)}c.strokeStyle=['#7bdfb994','#8dbeeb88','#b1a3ef60','#75dfbd70'][j];c.lineWidth=11;c.stroke()}
 const k=clamp(s.cinema/6,0,1),y=380-k*k*450,x=480+k*90;glow(x,y,115,'#b7ffe8');poly([[x-100,y+19],[x-48,y-18],[x,y-41],[x+48,y-18],[x+100,y+19],[x+55,y+44],[x-55,y+44]],'#273d56','#afffe4');poly([[x-34,y-12],[x,y-45],[x+34,y-12],[x,y+10]],'#b4fbee','#fff9de');for(let q=-55;q<=55;q+=22)dot(x+q,y+20,4,'#9cfbe5');if(!reduced){for(let j=0;j<30;j++)dot(x+Math.sin(j*3.1)*28,y+40+(j*16+t*90)%180,2.4,'#a2ffe4')}
 label('NURA TORNA A CASA',480,66,23,'#d7fcec');label('Trobar el camí també és una aventura.',480,502,15,'#c4ddf0');
 }
 function draw(s,dt=0){t+=dt;if(!cached){const ctx=layer.getContext('2d');if(ctx){c=ctx;city();c=scene;cached=true}}c.save();c.scale(canvas.width/W,canvas.height/H);if(s.status==='arrival'||s.status==='win'){farewell(s);c.restore();minimap(s);return}camX=clamp(s.p.x-W/2,0,E.W-W);camY=clamp(s.p.y-H/2,0,E.H-H);c.translate(-camX,-camY);if(cached)c.drawImage(layer,0,0);else city();if(!reduced){for(let j=0;j<20;j++){const y=(camY+j*33+t*8)%E.H;if(!E.bridges.some(b=>Math.abs(y-b.y)<b.h/2))line(E.canal.x+15+(j*33)%75,y,E.canal.x+50+(j*33)%75,y+2,'#83b9cd56',1.5)}}marker(E.garage,'TALLER · E','#a0efb9');marker(E.missions[s.mission]||E.dock,s.mission<E.missions.length?'BALISA '+(s.mission+1):'HANGAR · E','#ffdf9a');if(!s.secret){dot(E.secret.x,E.secret.y,4,'#cfb8f5');glow(E.secret.x,E.secret.y,16,'#bc99f6')}s.vehicles.forEach((v,i)=>car(v,s.alert>0,i));rider(s);c.restore();minimap(s);
 const target=E.missions[s.mission]||E.dock,tx=target.x-camX,ty=target.y-camY;if(tx<35||tx>W-35||ty<35||ty>H-35){const a=Math.atan2(ty-(s.p.y-camY),tx-(s.p.x-camX)),x=clamp(tx,40,W-40),y=clamp(ty,40,H-40);c.save();c.scale(canvas.width/W,canvas.height/H);c.translate(x,y);c.rotate(a);poly([[-14,-8],[13,0],[-14,8]],'#ffe0a2');c.restore()}
 }
 return {draw};
}
root.PedalCityRender={make};
})(window);
