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
const paintAlps=alpineScene(c);
function wing(){
  c.save();
  c.rotate(-.08*Math.sin(time*2.7)-s.vy*.0006);
  const edge=x=>-134+62*(1-Math.sqrt(Math.max(0,1-(x/117)**2)));
  for(let i=-5;i<=5;i++){
    const x=i*22;
    path([[x,edge(x)+14],[x*.36,-58],[i<0?-9:9,-38]],'#163746a0',1);
  }
  for(let i=-10;i<10;i++){
    const x=i*11,y=edge(x),z=edge(x+11),w=22-Math.abs(i+.5)*.8;
    const fabric=c.createLinearGradient(x,y,x+2,y+w);
    const stripe=Math.abs(i+.5);
    const colors=stripe<1||stripe>7&&stripe<9?['#ffffff','#ffe5bb','#c1ad97']:stripe>9?['#3c6475','#174457','#092637']:['#ffb34e','#ff5625','#ab2835'];
    colors.forEach((v,j)=>fabric.addColorStop(j*.5,v));
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+5,(y+z)/2-4,x+11,z);
    c.lineTo(x+11,z+w);c.quadraticCurveTo(x+5,(y+z)/2+w+3,x,y+w);
    c.closePath();c.fillStyle=fabric;c.fill();c.strokeStyle='#59243150';c.lineWidth=.65;c.stroke();
    path([[x+2,y+2],[x+3,y+w-2]],'#fff9cd55',1);
  }
  c.restore();
}
function terrain(){
  let from=-cam-300;
  for(const g of [...track.gaps,{x:track.finish+2000,end:Infinity}]){
    const x=g.x-cam;
    if(x>0 && from<960){
      const top=[[from,362]];
      for(let d=-105;d<=0;d+=5)top.push([x+d,362-42*((d+105)/105)**2]);
      for(let k=from+38;k<x-150;k+=71){
        const h=35+24*Math.sin((k+cam)*.61);
        path([[k,363],[k,360-h]],'#38353c',5);
        for(let i=0;i<3;i++){
          const y=343-h+i*h*.25,w=h*(.19+i*.065);
          path([[k,y],[k-w,y+h*.54],[k+w,y+h*.54]],'#135051');
          path([[k,y],[k-w,y+h*.54],[k-2,y+h*.48]],'#347e65');
        }
      }
      const rock=c.createLinearGradient(0,350,0,500);
      rock.addColorStop(0,'#825349');rock.addColorStop(1,'#202a3f');
      path([...top,[x,500],[from,500]],rock);
      for(let k=from;k<x-40;k+=37){
        const h=12+Math.sin((k+cam)*.35)*10;
        path([[k,372],[k+37,372],[k+29,390+h],[k+7,415+h],[k-2,394]],'#211f3344');
        for(let j=0;j<4;j++)path([[k+j*7,357],[k+3+j*7,345-h*.4],[k+7+j*7,358]],'#bed85f');
      }
      path(top,'#263f38',24);path(top,'#99c957',15);path(top,'#ffe095',6);
      for(let k=0;k<3;k++){
        const a=x-95+k*28;
        path([[a,323-k*6],[a+8,328-k*6],[a,335-k*6]],cream,4);
      }
    }
    from=g.end-cam;
    if(!g.wind||x>960||from<0)continue;
    const a=g.wind-cam;
    const wind=c.createLinearGradient(a-75,0,a+75,0);
    wind.addColorStop(0,'#00ffe900');wind.addColorStop(.5,'#21ffd666');wind.addColorStop(1,'#00ffe900');
    c.fillStyle=wind;c.fillRect(a-75,90,150,410);
    for(let i=0;i<12;i++){
      const y=470-(time*72+i*35)%380,b=a+44*Math.sin(i*7+time);
      path([[b-8,y+7],[b,y],[b+8,y+7]],'#aaffec',4);
    }
    text('↑ TÈRMICA',a-53,80,18,cream);
  }
  for(const r of track.rings){
    const x=r.x-cam;
    if(r.hit){
      r.at??=time;
      const t=(time-r.at)*2;
      if(t<1){
        c.save();c.globalAlpha=1-t;
        dot(x,r.y,20+t*49,cream,4*(1-t));
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6,d=26+t*(j%2?54:36);
          dot(x+Math.cos(a)*d,r.y+Math.sin(a)*d+32*t*t,3,cream);
        }
        text('+1',x-11,r.y-35-55*t,24,cream);
        c.restore();
      }
      continue;
    }
    if(x<-30||x>990)continue;
    c.save();c.shadowColor='#ffbf26';c.shadowBlur=15;dot(x,r.y,20,'#c67525',8);c.restore();dot(x,r.y-2,20,'#ffdc59',6);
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
  if(s.open || mode==='intro')wing();
  if(s.air && s.v>100){
    for(let i=0;i<5;i++){
      const n=(time*2+i*.33)%1, y=-55+i*14;
      path([[-40-n*95,y],[-62-n*95,y]],'rgba(255,255,255,'+(1-n)*.7+')',2);
    }
  }
  for(const x of [-26,26]){
    for(let i=0;i<6;i++){
      const a=s.angle+i*Math.PI/3;
      path([[x,0],[x+14*Math.cos(a),14*Math.sin(a)]],cream,1.5);
    }
    dot(x,0,16,ink,4);dot(x,0,13,'#6fe1db',1);
    dot(x,0,3,cream);
    for(let j=0;j<3;j++){
      const a=s.angle+j*2*Math.PI/3;
      dot(x+Math.cos(a)*15,Math.sin(a)*15,1.3,orange);
    }
  }
  const phase=s.air?0:s.angle*.48;
  path([[-26,-3],[0,-6],[0,6],[-26,3]],'#25313e',1);
  dot(0,0,6,ink,2);
  path([[-9*Math.cos(phase),-9*Math.sin(phase)],[9*Math.cos(phase),9*Math.sin(phase)]],cream,2);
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
  path([[-11,-37],[-2,-50]],'#113246',8);
  path([[-10,-36],[-6,-43]],'#59d8ce',4);
  path([[0,-66],[8,-70],[15,-67]],cream,2);
  path([[-12,-46],[-23,-43+Math.cos(time*12)*3],[-32,-47]],'#f33d26',4);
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
  paintAlps(level,cam,time);terrain();
  if(mode==='intro'){
    c.save();c.translate(300,304+Math.sin(now/650)*7);c.scale(1.78,1.78);
    c.translate(-185,-346);bike();c.restore();
  }else bike();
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
