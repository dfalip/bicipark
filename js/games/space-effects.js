/* Original BiciPark localized space effects. Independent of game physics and scoring. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BiciSpaceFX=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),MAX_PARTICLES=360,MAX_BLASTS=36;
function create(reduced=false){
 const blasts=[],particles=[];let seed=0x9e3779b9;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function clear(){blasts.length=particles.length=0}
 function add(e){
  if(!e||!Number.isFinite(e.x)||!Number.isFinite(e.y))return;
  const type=e.type, isBoss=type==='boss', isHit=type==='spark'||type==='intercept', isPlayer=type==='hit'||type==='end';
  if(!isBoss&&!isHit&&!isPlayer&&type!=='burst'&&type!=='pickup')return;
  const color=typeof e.color==='string'&&/^#[a-f0-9]{6}$/i.test(e.color)?e.color:'#ffab67';
  const size=clamp(Number(e.size)||(isBoss?65:isHit?12:isPlayer?36:28),8,100);
  const duration=reduced?.32:isBoss?1.1:isHit?.33:isPlayer?.65:.78;
  blasts.push({x:e.x,y:e.y,type,color,size,age:0,duration,phase:rnd()*TAU});
  if(blasts.length>MAX_BLASTS)blasts.splice(0,blasts.length-MAX_BLASTS);
  const count=reduced?(isBoss?10:4):isBoss?68:isHit?9:isPlayer?32:27;
  for(let i=0;i<count;i++){
   const a=rnd()*TAU,speed=(35+rnd()*165)*(isBoss?1.5:isHit?.72:1);
   const kind=i%7===0&&!isHit?'smoke':i%4===0&&!isHit?'debris':'spark';
   const life=(reduced?.23:isBoss?.70:.37)+rnd()*(reduced?.13:isHit?.16:.45);
   particles.push({x:e.x,y:e.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,r:kind==='smoke'?size*(.11+rnd()*.15):1.2+rnd()*2.9,kind,life,max:life,rotation:a,spin:(rnd()-.5)*8,color:i%3===0?color:i%3===1?'#ffe9b0':'#ff9b49'});
  }
  const cap=reduced?60:MAX_PARTICLES;if(particles.length>cap)particles.splice(0,particles.length-cap);
 }
 function step(dt){
  if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);
  for(let i=blasts.length-1;i>=0;i--){const b=blasts[i];b.age+=dt;if(b.age>=b.duration)blasts.splice(i,1)}
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;if(p.life<=0){particles.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;const drag=Math.exp(-(p.kind==='smoke'?2.5:1.35)*dt);p.vx*=drag;p.vy*=drag;p.rotation+=p.spin*dt;if(p.kind==='smoke')p.r+=dt*15;}
 }
 function circle(c,x,y,r,fill){c.beginPath();c.arc(x,y,Math.max(.1,r),0,TAU);c.fillStyle=fill;c.fill()}
 function ring(c,x,y,r,width,color,alpha){c.globalAlpha=clamp(alpha,0,1);c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}
 function flame(c,x,y,r,k,color,alpha){
  if(alpha<=0||r<=0)return;c.globalAlpha=clamp(alpha,0,1);
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff9dc');g.addColorStop(.24,'#ffd378');g.addColorStop(.52,'#fb8646');g.addColorStop(.78,color+'88');g.addColorStop(1,'#e2563000');circle(c,x,y,r,g);
 }
 function draw(c){
  if(!blasts.length&&!particles.length)return;c.save();
  // Smoke stays behind hot fragments. Localized light only; no screen-wide flashes.
  for(const p of particles)if(p.kind==='smoke'&&!reduced){c.globalAlpha=Math.min(.22,p.life/p.max*.26);circle(c,p.x,p.y,p.r,'#68748b')}
  for(const b of blasts){
   const f=clamp(b.age/b.duration,0,1),a=1-f,r=b.size*(.42+1.8*Math.sqrt(f));
   if(b.type==='spark'||b.type==='intercept'){ring(c,b.x,b.y,r*.95,1.5,b.color,a*.8);flame(c,b.x,b.y,r*.75,f,b.color,a*.68);continue}
   if(b.type==='pickup'){ring(c,b.x,b.y,r,2,b.color,a*.7);continue}
   ring(c,b.x,b.y,r,Math.max(1,3*a),b.color,a*.8);
   if(!reduced)ring(c,b.x,b.y,r*.73,1.3,'#ffe0a6',a*.5);
   flame(c,b.x,b.y,b.size*(.7+.72*Math.sin(Math.PI*f)),f,b.color,a*.95);
   if(!reduced){
    const n=b.type==='boss'?6:3;
    for(let i=0;i<n;i++){const local=f-i*.07;if(local<0||local>.72)continue;const th=b.phase+i*TAU/n,dist=b.size*(.32+local*.95),rr=b.size*(.33+.3*Math.sin(local*Math.PI))*Math.max(.2,1-local);flame(c,b.x+Math.cos(th)*dist,b.y+Math.sin(th)*dist,rr,local,b.color,(1-local)*a*.83)}
   }
  }
  for(const p of particles){if(p.kind==='smoke')continue;const a=clamp(p.life/p.max,0,1);c.globalAlpha=a;c.strokeStyle=p.color;c.fillStyle=p.color;
   if(p.kind==='debris'){c.save();c.translate(p.x,p.y);c.rotate(p.rotation);c.fillRect(-p.r,-p.r*.46,p.r*2.5,p.r*.92);c.fillStyle='#ffdc88';c.fillRect(-p.r,-p.r*.46,p.r*.7,p.r*.92);c.restore()}
   else{c.lineWidth=Math.max(1,p.r*.65);c.lineCap='round';c.beginPath();c.moveTo(p.x-p.vx*.032,p.y-p.vy*.032);c.lineTo(p.x,p.y);c.stroke();c.fillRect(p.x-1,p.y-1,2,2)}
  }
  c.restore();
 }
 function counts(){return {blasts:blasts.length,particles:particles.length}}
 return {add,step,draw,clear,counts};
}
// Short, deliberately quiet synthesized noise; never changes the audio preference.
function sound(audio,type){
 if(!audio||!['burst','boss','end','hit'].includes(type))return false;
 try{
  const big=type==='boss'||type==='end',duration=big?.52:.21,n=Math.ceil(audio.sampleRate*duration),buf=audio.createBuffer(1,n,audio.sampleRate),data=buf.getChannelData(0);
  let last=0;for(let i=0;i<n;i++){last=last*.72+(Math.random()*2-1)*.28;data[i]=last*Math.pow(1-i/n,2)}
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();src.buffer=buf;filter.type='lowpass';filter.frequency.setValueAtTime(big?1050:1650,audio.currentTime);filter.frequency.exponentialRampToValueAtTime(big?120:220,audio.currentTime+duration);gain.gain.setValueAtTime(big?.12:.075,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);
  src.connect(filter);filter.connect(gain);gain.connect(audio.destination);src.start();return true;
 }catch{return false}
}
return {create,sound,MAX_PARTICLES,MAX_BLASTS};
});
