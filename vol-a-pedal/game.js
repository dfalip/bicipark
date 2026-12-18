'use strict';
const el=id=>document.getElementById(id);
const canvas=el('scene'), c=canvas.getContext('2d');
const ink='#102f40',cream='#fff8da',orange='#ff723e';
let track,s,mode='intro',cam=0,time=0,last=0,level=0;
const held=new Set();
function reset(){
  level=el('level').selectedIndex;
  track=course(level);
  s=rider();
  time=0;
  held.clear();
}
reset();
function show(state,title,msg,button){
  mode=state;
  held.clear();
  el('panel').hidden=false;
  el('title').textContent=title;
  el('msg').textContent=msg;
  el('go').textContent=button;
}
function start(){
  if(mode==='lost')s=rider(s.checkpoint);
  if(mode==='won'){
    el('level').selectedIndex=(level+1)%3;
    reset();
  }
  mode='run';
  el('panel').hidden=true;
  document.activeElement?.blur();
  el('pause').textContent='Pausa';
}
function pause(){
  if(mode==='run'){
    show('paused','Pausa','El vol queda en espera.','Continua');
    el('pause').textContent='Continua';
  }else if(mode==='paused')start();
}
el('go').onclick=start;
el('pause').onclick=pause;
el('restart').onclick=el('level').onchange=()=>{reset();start()};
window.addEventListener('blur',()=>{held.clear();if(mode==='run')pause()});
for(const id of ['ride','fly']){
  const b=el(id);
  b.onpointerdown=e=>{
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    if(mode==='intro')start();
    if(mode==='run')held.add(id);
  };
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(id);
  b.oncontextmenu=e=>e.preventDefault();
}
window.addEventListener('keydown',e=>{
  if(e.target.tagName==='SELECT' && mode!=='run')return;
  if(e.code==='KeyP'&&!e.repeat)pause();
  if(e.code==='KeyR'&&!e.repeat){reset();start()}
  if(!['Space','ArrowRight'].includes(e.code))return;
  e.preventDefault();
  if(mode==='intro')start();
  if(mode==='run')held.add(e.code);
});
window.addEventListener('keyup',e=>held.delete(e.code));
function path(points,color,width=0){
  c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
function dot(x,y,r,color,w=0){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);
  if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
function text(str,x,y,size=16,color=ink){
  c.font='bold '+size+'px system-ui';c.fillStyle=color;c.fillText(str,x,y);
}
function landscape(){
  const sky=c.createLinearGradient(0,0,0,390);
  sky.addColorStop(0,['#41acce','#576db1','#bd545b'][level]);
  sky.addColorStop(1,['#fff3c3','#ffcfaf','#ffd18a'][level]);
  c.fillStyle=sky;c.fillRect(0,0,960,500);
  dot(745,88,68,'#fff2b539');dot(745,88,47,cream);
  for(let i=0;i<6;i++){
    const x=(i*245-cam*.09-time*6+3000)%1470-170,y=50+i%3*36;
    c.fillStyle='#fffae4aa';
    c.beginPath();c.roundRect(x,y,126,12,6);c.fill();
    dot(x+49,y-3,17,'#fffae4aa');dot(x+74,y-8,20,'#fffae4aa');
  }
  for(let j=0;j<3;j++){
    const offset=cam*(.12+j*.14);
    for(let i=Math.floor(offset/300)-1;i<offset/300+5;i++){
      const x=i*300-offset,y=122+j*92+Math.sin(i*12.7+j)*53;
      path([[x-320,490],[x-76,y+80],[x,y],[x+50,y+65],[x+275,490]],['#88acb7','#498496','#236070'][j]);
      path([[x,y],[x+50,y+65],[x+275,490],[x+40,490],[x-25,y+124]],'#173b582e');
      if(!j)path([[x-76,y+80],[x,y],[x+50,y+65],[x+9,y+40],[x-5,y+59],[x-17,y+40]],'#fffae6');
    }
  }
  for(let i=0;i<42;i++){
    const x=i*25-(cam*.6)%25,y=372+30*Math.sin((x+cam*.6)/105)+18*Math.cos(i+Math.floor(cam*.6/25));
    path([[x-33,500],[x,y],[x+33,500]],'#144654');
  }
}
function terrain(){
  let from=-cam-300;
  for(const g of [...track.gaps,{x:track.finish+2000,end:Infinity}]){
    const x=g.x-cam;
    if(x>0 && from<960){
      const top=[[from,362]];
      for(let d=-105;d<=0;d+=5)top.push([x+d,362-42*((d+105)/105)**2]);
      path([...top,[x,500],[from,500]],'#513d43');
      for(let k=from;k<x-40;k+=59)
        path([[k,380],[k+55,380],[k+30,490]],'#67494a');
      path(top,'#263f38',24);path(top,'#99c957',15);path(top,'#ffe095',6);
      for(let k=0;k<3;k++){
        const a=x-95+k*28;
        path([[a,323-k*6],[a+8,328-k*6],[a,335-k*6]],cream,4);
      }
    }
    from=g.end-cam;
    if(!g.wind||x>960||from<0)continue;
    const a=g.wind-cam;
    c.fillStyle='#70ffe236';c.fillRect(a-75,90,150,410);
    for(let i=0;i<12;i++){
      const y=470-(time*72+i*35)%380,b=a+44*Math.sin(i*7+time);
      path([[b-8,y+7],[b,y],[b+8,y+7]],'#aaffec',4);
    }
    text('↑ TÈRMICA',a-53,80,18,cream);
  }
  for(const r of track.rings){
    const x=r.x-cam;
    if(r.hit||x<-30||x>990)continue;
    dot(x,r.y,20,'#c67525',8);dot(x,r.y-2,20,'#ffdc59',6);
    dot(x-10,r.y-19,4,cream);
  }
  const f=track.finish-cam;
  path([[f,362],[f,212]],cream,5);
  path([[f,212],[f+111,212],[f+95,232],[f+111,252],[f,252]],ink);
  text('META',f+14,240,23,cream);
}
function bike(){
  c.save();c.translate(s.x-cam,s.y-16);
  c.rotate(s.air?Math.atan2(s.vy,Math.max(200,s.v))*.45:Math.atan((s.y-362)/55));
  if(s.open || mode==="intro"){
    for(const x of [-100,-65,65,100])
      path([[x,-113+Math.abs(x)*.25],[0,-39]],ink,1.4);
    const edge=x=>-137+48*(x/105)**2;
    for(let x=-105;x<105;x+=15){
      const y=edge(x),z=edge(x+15);
      path([[x,y],[x+15,z],[x+15,z+14],[x+7,y+18],[x,y+14]],Math.abs(x+7)<24?cream:x%30?orange:'#ee4934');
    }
  }
  for(const x of [-26,26]){
    for(let i=0;i<6;i++){
      const a=s.angle+i*Math.PI/3;
      path([[x,0],[x+14*Math.cos(a),14*Math.sin(a)]],cream,1.5);
    }
    dot(x,0,16,ink,4);dot(x,0,3,cream);
  }
  const phase=s.air?0:s.angle*.48;
  for(const sign of [-1,1]){
    const x=sign*9*Math.cos(phase),y=sign*9*Math.sin(phase);
    if(sign===1){
      path([[-26,0],[-10,-23],[0,0],[-26,0]],'#ffba39',4);
      path([[-10,-23],[17,-20],[0,0]],'#ffba39',4);
      path([[26,0],[15,-29],[22,-29]],ink,4);
      path([[-16,-24],[-6,-24]],ink,5);
    }
    const hip=[-10,-28],len=Math.hypot(x+10,y+28);
    const h=Math.sqrt(Math.max(0,20**2-len**2));
    path([hip,[(x-10)/2+h*(y+28)/len,(y-28)/2-h*(x+10)/len],[x,y]],sign===1?ink:'#33637c',7);
    path([[x-2,y],[x+6,y]],cream,4);
  }
  path([[-10,-29],[2,-48]],orange,15);
  path([[-16,-35],[-9,-49]],ink,8);
  path([[2,-46],[9,-34],[20,-29]],ink,6);
  dot(8,-58,9,'#ffca91');dot(6,-62,10,orange);
  path([[7,-60],[18,-60]],ink,5);
  c.restore();
}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  const pedal=held.has('ride')||held.has('ArrowRight'),fly=held.has('fly')||held.has('Space');
  if(mode==='run'){
    time+=dt;
    for(let i=0;i<6;i++){
      const result=step(track,s,pedal,fly,dt/6);
      if(result==='lost'){show('lost','Torna a agafar embranzida','Mantén la vela oberta des del salt fins que superis el barranc.','Torna a la rampa');break}
      if(result==='won'){
        show('won','Aterratge complet!',score()+' anelles · '+time.toFixed(1)+' s',level===2?'Torna a jugar':'Següent etapa');break;
      }
    }
  }
  const zoom=canvas.clientWidth<540?1.42:1;
  c.setTransform(zoom,0,0,zoom,0,-80*(zoom-1));
  cam=s.x-185;
  c.lineCap=c.lineJoin='round';
  landscape();terrain();bike();
  if(mode==='run' && s.air && s.open && ground(track,s.x)===362){
    c.fillStyle=ink;
    c.fillRect(235,50,376,42);
    text('Deixa la vela i prepara l’aterratge',251,78,20,cream);
  }
  el('progress').value=s.x/track.finish;
  el('hud').textContent='◎ '+score()+' · '+Math.round(s.v*.18)+' km/h';
  el('ride').classList.toggle('on',pedal);
  el('fly').classList.toggle('on',fly);
  if(mode==='run' && s.v<15&&!s.air)text('Mantén → per pedalar',115,245,21,cream);
  requestAnimationFrame(frame);
}
function score(){return track.rings.filter(r=>r.hit).length+'/'+track.rings.length}
requestAnimationFrame(frame);
