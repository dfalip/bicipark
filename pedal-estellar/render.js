(function(root){'use strict';
const E=root.PedalEstellar,{W,H,LEVELS,clamp}=E;
function make(canvas){const c=canvas.getContext('2d');const reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false;
 const sparks=[];let t=0;
 const themes=[{sky:['#0b1331','#24395c','#52628d'],hills:['#233753','#1d384b','#152f38'],grass:'#23574f',edge:'#81cfa2',soil:'#15383d',light:'#a1fbd3'},{sky:['#0b142d','#1b315b','#74668e'],hills:['#273956','#273952','#172f4a'],grass:'#344961',edge:'#82c6e7',soil:'#192e49',light:'#8ee8fa'},{sky:['#15142f','#39295c','#6177a2'],hills:['#483968','#313958','#242e4d'],grass:'#514872',edge:'#b1b5f7',soil:'#292b4a',light:'#d7b1ff'}];
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const line=(x,y,X,Y,color,w=2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke()};
 const ellipse=(x,y,rx,ry,fill,stroke,w=1)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
 const poly=(ps,fill,stroke,w=1)=>{c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
 const g=(x,y,X,Y,stops)=>{const a=c.createLinearGradient(x,y,X,Y);for(const [v,col] of stops)a.addColorStop(v,col);return a};
 const glow=(x,y,r,col)=>{const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col+'99');a.addColorStop(.4,col+'35');a.addColorStop(1,col+'00');ellipse(x,y,r,r,a)};
 const text=(s,x,y,size,color,align='center',weight=800)=>{c.font=weight+' '+size+'px system-ui';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(String(s),x,y)};
 function bg(s,cam){const th=themes[s.level],sky=g(0,0,0,H,[[0,th.sky[0]],[.45,th.sky[1]],[1,th.sky[2]]]);rect(0,0,W,H,sky);
  // Distant stars and a moving aurora ribbon, not a film scene.
  for(let i=0;i<118;i++){const x=((i*137.51+37-cam*.065)%W+W)%W,y=(i*61.73+13)%350,r=i%13===0?1.8:.7;if(i%11===0)glow(x,y,7,'#cce8ff');ellipse(x,y,r,r,i%4===0?'#f5e7d96c':'#d0e7f0a2')}
  for(let band=0;band<3;band++){const base=92+band*27,shift=(reduced?0:t*8)+cam*.025;c.beginPath();for(let x=-35;x<=W+40;x+=14){const y=base+Math.sin(x*.006+shift*.01+band)*35+Math.cos(x*.012-band)*15;if(x===-35)c.moveTo(x,y);else c.lineTo(x,y)}
   for(let x=W+40;x>=-35;x-=14){const y=base+28+band*15+Math.sin(x*.006+shift*.01+band+.4)*41+Math.cos(x*.012-band)*12;c.lineTo(x,y)}c.closePath();c.fillStyle=g(0,base-60,W,base+70,[[0,'#1eaeb600'],[.25,band===1?'#e684f23c':'#55e8b746'],[.63,'#7c97fa4b'],[1,'#93a6ff00']]);c.fill();
  }
  for(let layer=0;layer<3;layer++){const offs=cam*(.10+layer*.13),base=320+layer*31;c.beginPath();c.moveTo(0,H);for(let x=-16;x<=W+16;x+=20){const z=x+offs,y=base+Math.sin(z/(104-layer*12))*35+Math.cos(z/47+layer)*23;c.lineTo(x,y)}c.lineTo(W,H);c.closePath();c.fillStyle=th.hills[layer];c.fill()}
  if(s.level===1){const off=cam*.36,start=Math.floor(off/75)-1;for(let i=start;i<start+16;i++){const x=i*75-off,w=44+(i%3+3)%3*8,h=75+Math.abs(i*47%130),y=367-h;rect(x,y,w,h,'#14283d');rect(x+5,y-4,w-10,4,'#40577b');for(let j=0;j<Math.floor(h/18);j++)for(let k=0;k<3;k++)rect(x+8+k*12,y+10+j*17,4,7,(i+j+k)%4===0?'#e9b77d8f':'#5696b84a')}}
  else {const off=cam*.39,spacing=s.level===2?110:74,start=Math.floor(off/spacing)-2;for(let i=start;i<start+16;i++){const x=i*spacing-off,hh=(s.level===2?54:64)+Math.abs(i*37%85),y=386;line(x,y,x,y-hh*.9,'#122c3d',5);for(let k=0;k<3;k++){const a=y-hh+ k*hh*.22;poly([[x,a],[x-hh*.25*(1+k*.22),a+hh*.6],[x+hh*.25*(1+k*.22),a+hh*.6]],layerColor(s.level,k))}}}
 }
 const layerColor=(level,k)=>level===2?['#263351','#293553','#26304b'][k]:['#142f37','#193b40','#18343d'][k];
 function terrain(s,cam){const l=LEVELS[s.level],th=themes[s.level];let run=[];
  function flush(){if(run.length<2){run=[];return}const first=run[0],last=run.at(-1),depth=s.level===2?55:240;
   const lower=run.slice().reverse().map(([x,y])=>[x,y+depth+(s.level===2?16+Math.sin(x*.05)*9:0)]);poly([...run,...lower],th.soil);
   poly([...run,...run.slice().reverse().map(([x,y])=>[x,y+15])],th.grass);
   c.beginPath();run.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=3;c.strokeStyle=th.edge;c.stroke();
   for(let i=0;i<run.length;i+=4){const [x,y]=run[i];line(x+2,y+7,x+7,y+6,th.edge+'70',1);if(s.level!==2){rect(x+3,y+22,6,2,'#91bb9840');rect(x+11,y+39,8,2,'#83adc03b')}}
   if(s.level===2){poly([[first[0],first[1]+18],[first[0]+38,first[1]+70],[first[0]+10,first[1]+100]],'#1b2b4a')}
   run=[];
  }
  const step=5,a=Math.floor(cam/step)*step-10,b=cam+W+10;for(let x=a;x<=b;x+=step){const y=E.ground(l,x);if(y===null)flush();else run.push([x-cam,y])}flush();
  if(s.level===1)for(const [a,b] of l.gaps){if(b<cam||a>cam+W)continue;const x=a-cam,w=b-a;rect(x,468,w,72,'#143c61');for(let j=0;j<4;j++)line(x+(t*22+j*53)%w,478+j*13,x+Math.min(w,(t*22+j*53)%w+40),478+j*13,'#6fb9d678',2)}
  if(s.level===0){const st=Math.floor(cam/165)-1;for(let i=st;i<st+8;i++){const x=i*165+38,y=E.ground(l,x);if(y===null)continue;const px=x-cam;if(i%3===0){line(px,y,px,y-35,'#253a38',4);ellipse(px,y-36,4,5,'#c6f7a9');glow(px,y-34,18,'#8df1a9')}else for(let k=0;k<3;k++){const xx=px+k*8-8;line(xx,y-1,xx-3,y-9-k*2,'#8cc6a1a0',2)}}}
 }
 function gem(x,y,color,phase){const yy=y+Math.sin(t*3+phase)*4;glow(x,yy,27,color);poly([[x,yy-15],[x+11,yy-6],[x+7,yy+11],[x,yy+17],[x-8,yy+10],[x-11,yy-6]],'#3c9f9e',color,2);poly([[x,yy-15],[x+11,yy-6],[x,yy+5],[x-11,yy-6]],'#d2fff1');poly([[x,yy+5],[x+11,yy-6],[x+7,yy+11],[x,yy+17]],color);line(x,yy-12,x,yy+13,'#ffffff8a',1)}
 function object(o,s,cam){if(o.taken)return;const q=o.type==='drone'?E.dronePos(o,s.t):o,x=q.x-cam,y=q.y;if(x<-70||x>W+70)return;const th=themes[s.level];
  if(o.type==='crystal'){gem(x,y,th.light,o.x*.01);return}
  if(o.type==='charge'){glow(x,y,24,'#81f1cb');ellipse(x,y,14,14,'#173846','#77e8b9',2);poly([[x+2,y-10],[x-6,y+1],[x-1,y+1],[x-3,y+10],[x+7,y-2],[x+1,y-2]],'#e0ffcf');return}
  if(o.type==='ring'){glow(x,y,43,'#a5e8ff');ellipse(x,y,26,38,null,'#8ce9e9',4);ellipse(x,y,20,32,null,'#c4f8e988',1.8);for(let k=0;k<4;k++){const a=t*1.6+k*Math.PI/2;ellipse(x+Math.cos(a)*25,y+Math.sin(a)*37,2.4,2.4,'#fff6b8')}return}
  if(o.type==='hurdle'){if(s.level===0){poly([[x-25,y+17],[x-16,y-7],[x+4,y-15],[x+23,y+17]],'#34414b','#73899a',2);poly([[x-16,y-7],[x+4,y-15],[x+13,y+1],[x-2,y+8]],'#687684')}else{rect(x-21,y-11,42,28,'#4c465a');rect(x-21,y-12,42,6,'#a0b7be');for(let a=-16;a<16;a+=13)line(x+a,y+13,x+a+12,y-5,'#e5af78',4)}return}
  glow(x,y,28,'#f3a5db');poly([[x-24,y-5],[x-11,y-13],[x+11,y-13],[x+24,y-5],[x+18,y+8],[x-18,y+8]],'#403b60','#e2a2da',2);ellipse(x,y,8,6,'#f3b4dc');for(const a of [-20,20])line(x+a,y+7,x+a*.8,y+13,'#b4d7ed',3);
 }
 function portal(s,cam){const l=LEVELS[s.level],x=l.length-60-cam,y=E.floorY(l,l.length-60);if(x<W+100&&x>-100){const col=s.fragments>=3?'#9cf8df':'#8c8fb0';glow(x,y-66,84,col);ellipse(x,y-65,44,65,'#243b5466',col,5);ellipse(x,y-65,35,55,null,col+'8b',3);for(let a=0;a<8;a++){const r=a*Math.PI/4+t*.6;ellipse(x+Math.cos(r)*40,y-65+Math.sin(r)*60,3,3,col)}text(s.fragments>=3?'PORTAL OBERT':'PORTAL '+Math.min(3,s.fragments)+'/3',x,y-145,12,col)}}
 function checkpoint(s,cam){const l=LEVELS[s.level],x=l.checkpoint-cam,y=E.floorY(l,l.checkpoint),col=s.checkpointLit?'#a1f9bb':'#97abc0';if(x< -40||x>W+40)return;line(x,y,x,y-64,'#acb8d0',3);poly([[x,y-64],[x+34,y-55],[x,y-43]],col);if(s.checkpointLit)glow(x+12,y-55,22,col);text('CONTROL',x,y-77,10,col)}
 function bike(s,cam){const p=s.p,x=p.x-cam,y=p.y,phase=t*8+Math.abs(p.x)*.04,pr=s.profile||{},frame=pr.bike||'#ffc978',skin=pr.skin||'#edc5a5',hair=pr.hair||'#f6bd73',jacket=pr.jacket||'#327c9b',face=p.vx< -12?-1:1;
  if(p.flying||!p.grounded){const th=themes[s.level];glow(x,y-20,p.flying?70:39,th.light);if(p.flying&&!reduced){for(let i=0;i<9;i++){const xx=x-face*((t*105+i*17)%90),yy=y-6+Math.sin(i*1.9+t*4)*12;ellipse(xx,yy,2.4,2.4,i%2?'#b2f6d0':'#b0d7ff70')}}}
  c.save();c.translate(x,y-17);c.rotate(p.angle);c.scale(face,1);if(s.inv>.25&&Math.sin(s.t*24)<0&&!reduced)c.globalAlpha=.6;
  for(const wx of [-25,25]){ellipse(wx,0,15,15,'#152339','#92abd2',3);ellipse(wx,0,11,11,null,'#a3efdf',1);for(let i=0;i<5;i++){const a=i*Math.PI*2/5+phase;line(wx,0,wx+11*Math.cos(a),11*Math.sin(a),'#8fbdc3',1)}ellipse(wx,0,3,3,'#e1f6e5')}
  line(-25,0,-12,-21,frame,4);line(-12,-21,0,0,frame,4);line(0,0,14,-20,frame,4);line(14,-20,25,0,frame,4);line(-25,0,0,0,frame,4);line(-12,-21,14,-20,frame,4);line(14,-20,17,-29,'#bfdfe2',3);line(12,-29,22,-29,'#d8eaf2',3);line(-16,-24,-7,-24,'#203044',4);
  const pedalX=Math.cos(phase)*6,pedalY=Math.sin(phase)*6;line(0,0,pedalX,pedalY,'#d7d9de',3);
  line(-7,-27,-3,-12,'#7baced',8);line(-3,-12,pedalX,pedalY,'#9cc0df',6);line(pedalX-3,pedalY,pedalX+6,pedalY,'#182c45',5);
  poly(pr.body==='femeni'?[[-14,-29],[-10,-44],[-1,-49],[7,-34],[4,-23]]:[[-17,-29],[-12,-44],[-1,-49],[9,-34],[5,-23]],jacket,'#79c8df',1.6);line(3,-39,14,-29,skin,5);if(pr.length==='llarg'){line(-7,-55,-11,-36,hair,8)}ellipse(0,-52,8,10,skin);poly([[-10,-52],[-9,-61],[2,-64],[10,-56],[11,-52]],hair,'#8e9ca680',1.3);line(1,-52,8,-52,'#415375',2);
  // Nura is a small geometric light-creature travelling in a purpose-built rear pod.
  line(-17,-18,-31,-18,'#a4c4ca',3);glow(-30,-31,26,'#85f3cb');ellipse(-31,-31,12,16,'#184b61','#8be7d4',2);poly([[-39,-34],[-36,-42],[-26,-42],[-23,-34],[-27,-25],[-35,-25]],'#81e0c3','#b7ffdf',1);for(const e of [-35,-28])ellipse(e,-34,2,2.7,'#163f4b');ellipse(-31,-29,2.5,1.3,'#d4fff0');line(-32,-42,-35,-48,'#bbf9d9',1.8);ellipse(-35,-48,2.5,2.5,'#e7ffd1');
  c.restore();
 }
 function burst(s,e){if(reduced||!['collect','ring','charge','lift','land','portal','win','hit','checkpoint'].includes(e.type))return;const p=s.p,n=e.type==='hit'?15:12;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+t,sp=30+i*6;sparks.push({x:p.x,y:p.y-30,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:.45+i%3*.15,color:e.type==='hit'?'#ff8b89':i%3===0?'#fce5a2':'#a2f5dc'})}if(sparks.length>100)sparks.splice(0,sparks.length-100)}
 function draw(s,dt=0){t+=dt;const cam=clamp(s.p.x-205,0,LEVELS[s.level].length-W+80);c.save();c.scale(canvas.width/W,canvas.height/H);c.clearRect(0,0,W,H);bg(s,cam);terrain(s,cam);checkpoint(s,cam);portal(s,cam);for(const o of s.objects)object(o,s,cam);bike(s,cam);
  for(let i=sparks.length-1;i>=0;i--){const a=sparks[i];a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;if(a.life<=0){sparks.splice(i,1);continue}c.globalAlpha=clamp(a.life*1.8,0,1);ellipse(a.x-cam,a.y,2.5,2.5,a.color);c.globalAlpha=1}
  c.restore();
 }
 return {draw,burst,clear:()=>{sparks.length=0;t=0}};
}
root.PedalEstellarRender={make};
})(window);
