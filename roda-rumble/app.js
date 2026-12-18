import {WORLD,LEVELS,newGame,setAim,aimFromPointer,fire,turbo,step,nextShot,
  aliveTargets,starsFor,clamp,SHOT_TYPES,upcomingShot,predictShot} from "./engine.js";

const canvas=document.getElementById("gameCanvas");
const ctx=canvas.getContext("2d");
const $=id=>document.getElementById(id);
const el={
  shots:$("shotsValue"),targets:$("targetsValue"),score:$("scoreValue"),best:$("bestValue"),
  level:$("levelSelect"),subtitle:$("levelSubtitle"),stageName:$("stageName"),
  phase:$("phaseLabel"),tip:$("stageTip"),notice:$("impactNotice"),status:$("gameStatus"),
  fire:$("fireButton"),turbo:$("turboButton"),next:$("nextButton"),retry:$("retryButton"),sound:$("soundToggle"),
  angle:$("angleInput"),power:$("powerInput"),angleValue:$("angleValue"),
  powerValue:$("powerValue"),result:$("resultPanel"),resultTitle:$("resultTitle"),
  resultDescription:$("resultDescription"),resultIcon:$("resultIcon"),
  resultKicker:$("resultKicker"),stars:$("resultStars"),resultButton:$("resultButton"),
  wheelCard:$("wheelCard"),wheelIcon:$("wheelIcon"),wheelName:$("wheelName"),
  wheelHelp:$("wheelHelp"),trajectoryHint:$("trajectoryHint")
};
let game=newGame(0),lastFrame=null,dragging=false,pointerId=null,previousPhase="aim";
let noticeAge=0,prevScore=0,paused=false;
let previewCacheKey=null,previewCache=null;
function cachedPrediction(){
  // Recalculate only when aim or shot changes, not every animation frame.
  const key=[game.levelIndex,game.shotCount,game.angle.toFixed(1),game.power.toFixed(1)].join("|");
  if(previewCacheKey!==key){
    previewCacheKey=key;
    previewCache=predictShot(game);
  }
  return previewCache;
}
const reducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches||false;
const bestKey=index=>`bicipark-roda-rumble-best-${index}-v1`;
function storedBest(index){
  try{const n=Number(localStorage.getItem(bestKey(index)));return Number.isFinite(n)&&n>0?n:0;}
  catch{return 0;}
}
function setBest(index,score){
  try{localStorage.setItem(bestKey(index),String(score));}catch{/* private browsing */}
}
function format(n){return Math.round(n).toLocaleString("ca-ES");}
let soundEnabled=false,audioContext=null;
function sound(kind){
  // Procedural effects only; no soundtrack or copyrighted audio samples.
  if(!soundEnabled)return;
  try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    if(!audioContext)audioContext=new Audio();
    if(audioContext.state==="suspended")audioContext.resume().catch(()=>{});
    const oscillator=audioContext.createOscillator();
    const volume=audioContext.createGain();
    const now=audioContext.currentTime;
    const duration=kind==="win"?.28:kind==="impact"?.19:.12;
    const startFrequency=kind==="win"?480:kind==="launch"?240:kind==="ability"?400:145;
    const endFrequency=kind==="win"?730:kind==="launch"?410:kind==="ability"?125:65;
    oscillator.type=kind==="impact"?"sawtooth":"triangle";
    oscillator.frequency.setValueAtTime(startFrequency,now);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency,now+duration);
    volume.gain.setValueAtTime(.0001,now);
    volume.gain.linearRampToValueAtTime(kind==="impact"?.065:.04,now+.012);
    volume.gain.exponentialRampToValueAtTime(.0001,now+duration);
    oscillator.connect(volume);volume.connect(audioContext.destination);
    oscillator.start(now);oscillator.stop(now+duration+.01);
  }catch{/* Sound is strictly optional: never break the game. */}
}
// Invert the discrete drag/gravity update used by predictShot. The first
// and last reachable flight times give the low and high ballistic arcs.
function solveTarget(x,y,high){
  const dt=1/120,drag=Math.exp(-.045*dt);
  let horizontal=0,best=null,miss=Infinity;
  for(let n=1;n<=250;n++){
    horizontal+=dt*drag**n;
    const t=n*dt,drop=650*dt*dt*n*(n+1)/2;
    const vx=(x-WORLD.anchor.x)/horizontal;
    const up=(WORLD.anchor.y+drop-y)/t;
    const angle=clamp(Math.atan2(up,vx)*180/Math.PI,8,78);
    const power=clamp((Math.hypot(vx,up)-115)/5.1,15,100);
    const speed=115+power*5.1,theta=angle*Math.PI/180;
    const error=Math.hypot((speed*Math.cos(theta)-vx)*horizontal,
                           (speed*Math.sin(theta)-up)*t);
    if(error<miss-0.01 || (high && error<0.01)){
      best={angle,power,error};
      miss=error;
    }
    if(!high && miss<0.01)break;
  }
  return best;
}
let mark=null,highArc=false;
function targetAt(x,y){
  const result=solveTarget(x,y,highArc);
  mark={x,y,error:result.error};
  setAim(game,result.angle,result.power);
  syncUI();
}
function targetingUI(){
  const arc=$("arcButton");
  arc.hidden=!mark || game.phase!=="aim";
  arc.disabled=paused;
  arc.textContent=highArc?"Passa a tir directe":"Passa a tir alt";
  if(arc.hidden||paused)return;
  const hit=cachedPrediction().hit;
  const object={robot:"robot",bomb:"bidó",glass:"vidre",steel:"acer",wood:"fusta"};
  const first=hit?"Primer contacte previst: "+object[hit.material||hit.kind]:"Sense contacte previst";
  el.status.textContent=(highArc?"Tir alt":"Tir directe")+" · "+first+
    (mark.error>18?" · Punt fora d’abast sense turbo":"");
  el.tip.textContent="Cian: punt triat · Creu: primer impacte previst. Prem Llança per disparar.";
}
$("arcButton").addEventListener("click",()=>{
  if(!mark||paused||game.phase!=="aim")return;
  highArc=!highArc;
  targetAt(mark.x,mark.y);
});

function fireAction(){
  if(!paused&&fire(game)){mark=null;highArc=false;sound("launch");}
  syncUI();
}
function specialAction(){
  if(!paused&&turbo(game))sound("ability");
  syncUI();
}

function currentDescription(){
  if(game.phase==="aim")return "Toca una torre per apuntar o arrossega la roda i deixa-la anar.";
  if(game.phase==="flying"){
    if(game.projectile?.turbo)return "Habilitat especial utilitzada. Mira la reacció en cadena!";
    return game.projectile?.type==="pulse"?"Prem ✦ o Espai prop d'una torre: ona expansiva!":
      game.projectile?.type==="drill"?"Prem ✦ o Espai: turbo perforador d'acer!":
      "Prem ✦ o Espai: martell d'impacte!";
  }
  if(game.phase==="between")return "Tens més rodes! Prepara el següent llançament.";
  if(game.phase==="won")return "Nivell superat! Mira les estrelles i continua.";
  return "Se t'han acabat les rodes. Reintenta el nivell.";
}
function syncUI(){
  el.shots.textContent=String(game.shotsLeft);
  el.targets.textContent=String(aliveTargets(game));
  el.score.textContent=format(game.score);
  el.best.textContent=format(Math.max(game.score,storedBest(game.levelIndex)));
  el.phase.textContent=({aim:"APUNTA I DISPARA",flying:"✦ EN VOL",between:"PRÒXIM LLANÇAMENT",
    won:"🏆 VICTÒRIA",lost:"SENSE RODES"})[game.phase];
  el.stageName.textContent=`NIVELL ${game.levelIndex+1} · ${game.levelName.toUpperCase()}`;
  el.tip.textContent=currentDescription();
  el.status.textContent=game.notice;
  targetingUI();
  el.fire.disabled=paused||game.phase!=="aim";
  el.turbo.disabled=paused||game.phase!=="flying"||Boolean(game.projectile?.turbo);
  const wheel=game.phase==="flying"?SHOT_TYPES.find(w=>w.id===game.projectile?.type):
    upcomingShot(game);
  if(wheel){
    el.wheelCard.style.setProperty("--wheel-color",wheel.color);
    el.wheelIcon.textContent=wheel.icon;
    el.wheelName.textContent=wheel.label;
    el.wheelHelp.textContent=wheel.help;
    el.turbo.textContent=wheel.id==="pulse"?"✦ ONA EXPANSIVA":
      wheel.id==="drill"?"◆ TURBO TREPANT":"● TURBO MARTELL";
  }
  el.wheelCard.hidden=game.phase==="won"||game.phase==="lost";
  el.trajectoryHint.hidden=game.phase!=="aim";
  el.next.hidden=game.phase!=="between";
  el.angle.disabled=paused||game.phase!=="aim";
  el.power.disabled=paused||game.phase!=="aim";
  el.next.disabled=paused;
  $("pauseButton").textContent=paused?"▶ CONTINUA":"Ⅱ PAUSA";
  $("pauseButton").setAttribute("aria-pressed",String(paused));
  $("pauseButton").disabled=game.phase==="won"||game.phase==="lost";
  if(paused){el.phase.textContent="PAUSA";el.status.textContent="Partida pausada.";}
  el.angle.value=String(Math.round(game.angle));
  el.power.value=String(Math.round(game.power));
  el.angleValue.textContent=`${Math.round(game.angle)}°`;
  el.powerValue.textContent=`${Math.round(game.power)}%`;
  el.level.value=String(game.levelIndex);
  el.subtitle.textContent=LEVELS[game.levelIndex].subtitle;
  const complete=game.phase==="won"||game.phase==="lost";
  el.result.hidden=!complete;
  if(complete){
    const win=game.phase==="won",stars=starsFor(game);
    el.resultIcon.textContent=win?"🏆":"🔧";
    el.resultKicker.textContent=win?"MISSIÓ COMPLETADA":"TORNA-HO A PROVAR";
    el.resultTitle.textContent=win?"ESTRUCTURES A TERRA!":"ENCARA QUEDA FERRALLA";
    el.resultDescription.textContent=win
      ?`${format(game.score)} punts · ${game.shotsTotal-game.shotsLeft} rodes llançades · ${stars} estrelles.`
      :`Has aconseguit ${format(game.score)} punts. Prova un angle diferent o busca el vidre i els bidons.`;
    el.stars.textContent=win?"★".repeat(stars)+"☆".repeat(3-stars):"☆☆☆";
    el.stars.setAttribute("aria-label",`${stars} de 3 estrelles`);
    el.resultButton.textContent=win && game.levelIndex<LEVELS.length-1?
      "SEGÜENT NIVELL →":win?"TORNA A JUGAR ↻":"REINTENTA ↻";
  }
}
function reset(index=game.levelIndex){
  mark=null;highArc=false;wake.length=0;
  game=newGame(index);paused=false;lastFrame=null;dragging=false;pointerId=null;previousPhase=game.phase;
  prevScore=0;noticeAge=0;el.notice.hidden=true;
  previewCacheKey=null;previewCache=null;
  syncUI();draw();
}
function announce(){
  const phase=game.phase;
  if(game.score>prevScore){
    sound("impact");
    el.notice.textContent=game.combo>1?"CADENA ×"+game.combo:"IMPACTE!";
    el.notice.hidden=false;noticeAge=.64;
  }
  if(phase!==previousPhase){
    if(phase==="won"){
      sound("win");
      if(game.score>storedBest(game.levelIndex))setBest(game.levelIndex,game.score);
      el.notice.textContent="NIVELL SUPERAT!";el.notice.hidden=false;noticeAge=1.1;
    }else if(phase==="lost") {
      el.notice.textContent="TORNA-HI!";el.notice.hidden=false;noticeAge=.75;
    }
    previousPhase=phase;
  }
  prevScore=game.score;
}
function toWorld(event){
  const rect=canvas.getBoundingClientRect();
  const sx=WORLD.width/Math.max(rect.width,1),sy=WORLD.height/Math.max(rect.height,1);
  return {x:(event.clientX-rect.left)*sx,y:(event.clientY-rect.top)*sy};
}
function grab(event){
  if(paused||dragging||event.isPrimary===false||(event.button!=null&&event.button!==0))return;
  if(game.phase==="flying"){event.preventDefault();specialAction();return;}
  if(game.phase!=="aim")return;
  const p=toWorld(event);
  if(p.x>WORLD.anchor.x+170){
    event.preventDefault();
    targetAt(p.x,Math.min(p.y,WORLD.ground-19));
    return;
  }
  if(Math.hypot(p.x-WORLD.anchor.x,p.y-WORLD.anchor.y)>170)return;
  mark=null;
  event.preventDefault();
  pointerId=event.pointerId;dragging=true;
  try{canvas.setPointerCapture(pointerId);}catch{/* old browsers */}
  aimFromPointer(game,p.x,p.y);syncUI();
}
function move(event){
  if(!dragging||event.pointerId!==pointerId)return;
  event.preventDefault();
  const p=toWorld(event);
  aimFromPointer(game,p.x,p.y);syncUI();
}
function release(event){
  if(!dragging||event.pointerId!==pointerId)return;
  event.preventDefault();
  dragging=false;pointerId=null;
  if(event.type==="pointercancel"){syncUI();return;}
  fireAction();
}
canvas.addEventListener("pointerdown",grab);
canvas.addEventListener("pointermove",move);
canvas.addEventListener("pointerup",release);
canvas.addEventListener("pointercancel",release);
canvas.addEventListener("lostpointercapture",event=>{
  if(dragging&&event.pointerId===pointerId){dragging=false;pointerId=null;syncUI();}
});
el.fire.addEventListener("click",fireAction);
el.turbo.addEventListener("click",specialAction);
el.next.addEventListener("click",()=>{if(!paused)nextShot(game);syncUI();});
el.retry.addEventListener("click",()=>reset());
el.sound.addEventListener("click",()=>{
  soundEnabled=!soundEnabled;
  el.sound.setAttribute("aria-pressed",String(soundEnabled));
  el.sound.textContent=soundEnabled?"🔊 SO ACTIVAT":"🔇 SO DESACTIVAT";
  if(soundEnabled)sound("ability");
});
el.level.addEventListener("change",()=>reset(Number(el.level.value)));
el.angle.addEventListener("input",()=>{mark=null;setAim(game,Number(el.angle.value),game.power);syncUI();});
el.power.addEventListener("input",()=>{mark=null;setAim(game,game.angle,Number(el.power.value));syncUI();});
el.resultButton.addEventListener("click",()=>{
  reset(game.phase==="won"&&game.levelIndex<LEVELS.length-1?game.levelIndex+1:game.levelIndex);
});
function setPause(value){if(game.phase==="won"||game.phase==="lost")return;paused=value;dragging=false;pointerId=null;lastFrame=null;syncUI();}
$("pauseButton").addEventListener("click",()=>setPause(!paused));
window.addEventListener("keydown",event=>{
  if(["KeyP","Escape"].includes(event.code)&&!event.repeat&&!(event.target instanceof HTMLElement&&["INPUT","SELECT","TEXTAREA"].includes(event.target.tagName))){event.preventDefault();setPause(!paused);return;}
  if(paused)return;
  if(event.target instanceof HTMLElement && (["BUTTON","SELECT","INPUT","A","TEXTAREA"].includes(event.target.tagName)||event.target.isContentEditable))return;
  if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.code))event.preventDefault();
  if(game.phase==="aim"){
    if(event.code.startsWith("Arrow"))mark=null;
    if(event.code==="ArrowUp")setAim(game,game.angle+2,game.power);
    if(event.code==="ArrowDown")setAim(game,game.angle-2,game.power);
    if(event.code==="ArrowRight")setAim(game,game.angle,game.power+3);
    if(event.code==="ArrowLeft")setAim(game,game.angle,game.power-3);
    if(event.code==="Space"&&!event.repeat)fireAction();
  }else if(game.phase==="flying"&&event.code==="Space"&&!event.repeat)specialAction();
  else if(game.phase==="between"&&event.code==="Space"&&!event.repeat)nextShot(game);
  else if((game.phase==="won"||game.phase==="lost")&&event.code==="Space"&&!event.repeat)
    reset(game.phase==="won"&&game.levelIndex<LEVELS.length-1?game.levelIndex+1:game.levelIndex);
  syncUI();
});
window.addEventListener("blur",()=>{dragging=false;pointerId=null;if(game.phase==="flying"||game.phase==="between")setPause(true);});
document.addEventListener("visibilitychange",()=>{if(document.hidden){dragging=false;pointerId=null;lastFrame=null;if(game.phase==="flying"||game.phase==="between")setPause(true);}});

function roundedRect(x,y,w,h,r=8){
  ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));
}
let port,portLevel=-1,clock=0;
const wake=[];
function paintPort(){
  port=document.createElement('canvas');
  port.width=WORLD.width;port.height=WORLD.height;
  portLevel=game.levelIndex;
  const g=port.getContext('2d');
  let seed=301+portLevel;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const fill=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  const line=(x,y,u,v,color,w=2)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=w;g.stroke();
  };
  const dusk=['#ff7359','#db51a0','#16bccc'][portLevel%3];
  const sky=g.createLinearGradient(0,0,0,460);
  sky.addColorStop(0,'#0b1336');sky.addColorStop(.46,'#483470');
  sky.addColorStop(.86,dusk);sky.addColorStop(1,'#ffb255');
  fill(0,0,1000,560,sky);
  for(let i=0;i<190;i++)fill(rand()*1000,rand()*210,rand()*2,1.3,'#f1e8ffc0');
  const sunX=516+portLevel*28;
  g.save();
  g.shadowColor=dusk;g.shadowBlur=65;
  g.fillStyle='#ffdc98';g.beginPath();g.arc(sunX,230,92,0,7);g.fill();
  g.clip();g.shadowBlur=0;
  for(let i=0;i<9;i++)fill(sunX-95,212+i*13,190,i+1,sky);
  g.restore();
  for(let i=0;i<40;i++)fill(rand()*1000,110+rand()*200,rand()*170,1+rand()*4,'#ffada32a');
  for(let j=0;j<3;j++){
    for(let x=-10;x<1000;){
      const w=17+rand()*44,y=245+rand()*120+j*43;
      const col=['#56356d','#322855','#191e40'][j];
      fill(x,y,w,455-y,col);fill(x,y,w,2,'#ff8b7770');
      if(rand()<.4){
        fill(x+5,y-12,w*.6,12,col);
        fill(x+8,y-42,2,32,col);fill(x+8,y-42,2,3,'#ff7373');
      }
      for(let u=x+5;u<x+w-5;u+=7)for(let v=y+9;v<438;v+=11)
        if(rand()<.34)fill(u,v,3,5,rand()<.5?'#ffcf8e66':'#6bdbff55');
      x+=w+2;
    }
  }
  fill(0,433,1000,77,'#152c50');
  for(let i=0;i<800;i++)fill(rand()*1000,434+rand()*75,rand()*26,1,rand()<.5?'#fa6d922e':'#47e8ff30');
  for(const [x,y,dir] of [[307,150,1],[917,122,-1],[49,205,1]]){
    const dark='#151931';
    for(let i=0;i<12;i++){
      const v=y+22*i;
      line(x-10,v,x+10,v+22,dark,3);line(x-10,v+22,x+10,v,dark,3);
    }
    for(const dx of [-11,11])line(x+dx,y,x+dx,440,dark,5);
    line(x-60*dir,y,x+151*dir,y,dark,10);
    line(x,y-48,x-56*dir,y,dark);line(x,y-48,x+146*dir,y,dark);
    line(x,y-48,x,y,dark,5);fill(x-3,y-51,6,5,'#ff475b');
    fill(x-18,y-20,36,23,dark);fill(x-11,y-15,22,9,'#ffb468');
    line(x+106*dir,y,x+106*dir,y+74,dark);
    fill(x+106*dir-5,y+70,10,9,dark);
  }
  fill(0,510,1000,50,'#0b1229');
  fill(0,510,1000,4,'#7bf5f4');
  fill(0,516,1000,6,'#354362');
  for(let x=-12;x<1010;x+=36){
    line(x,539,x+13,526,'#ffab40',13);
    fill(x,548,30,3,'#2c3956');
  }
}
function backdrop(){
  if(!port||portLevel!==game.levelIndex)paintPort();
  ctx.drawImage(port,0,0);
  ctx.save();
  ctx.globalAlpha=.6;
  for(let i=0;i<47;i++){
    const x=(i*139+clock*17)%1000,y=508-(i*61+clock*(12+i%18))%310;
    ctx.fillStyle=i%2?'#ffb746':'#fffad9';ctx.fillRect(x,y,2,3);
  }
  ctx.restore();
}
function drawSling(){
  const {x,y}=WORLD.anchor;
  ctx.save();ctx.translate(x,y);
  const bar=(a,b,u,v,w,color)=>{
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();
    ctx.moveTo(a,b);ctx.lineTo(u,v);ctx.stroke();
  };
  ctx.lineCap='round';
  for(const [w,col] of [[24,'#0b1427'],[17,'#506988'],[9,'#253858'],[3,'#78cfe3']]){
    bar(-10,96,-10,-6,w,col);bar(-10,-6,-29,-24,w,col);bar(-10,-6,20,-35,w,col);
  }
  for(const [u,v] of [[-29,-24],[20,-35],[-10,-6]]){
    ctx.fillStyle='#ffae33';ctx.beginPath();ctx.arc(u,v,9,0,7);ctx.fill();
    ctx.fillStyle='#142336';ctx.beginPath();ctx.arc(u,v,4,0,7);ctx.fill();
  }
  ctx.fillStyle='#131b35';roundedRect(-52,87,86,34);ctx.fill();
  for(let i=0;i<5;i++)bar(-41+i*14,111,-34+i*14,97,6,'#ffc252');
  ctx.restore();
}
function drawAim(){
  if(game.phase!=="aim")return;
  const theta=game.angle*Math.PI/180,force=115+game.power*5.1;
  const a=WORLD.anchor;
  const pull=19+game.power*.72;
  const px=a.x-Math.cos(theta)*pull,py=a.y+Math.sin(theta)*pull;
  // Curved trajectory ghost uses same base launch velocity and gravity.
  ctx.save();
  ctx.strokeStyle="#ff9254";ctx.lineWidth=6;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(a.x-29,a.y-24);ctx.lineTo(px,py);
  ctx.lineTo(a.x+20,a.y-35);ctx.stroke();
  const prediction=cachedPrediction();
  if(mark){
    ctx.save();ctx.translate(mark.x,mark.y);
    ctx.strokeStyle="#4efff6";ctx.lineWidth=3;
    ctx.shadowColor="#003852";ctx.shadowBlur=6;
    for(let k=0;k<4;k++){
      ctx.rotate(Math.PI/2);ctx.beginPath();
      ctx.moveTo(11,25);ctx.lineTo(25,25);ctx.lineTo(25,11);ctx.stroke();
    }
    ctx.restore();
  }
  for(let i=1;i<prediction.points.length;i++){
    const point=prediction.points[i];
    const flash=!reducedMotion && Math.floor(clock*17)%prediction.points.length===i;
    ctx.fillStyle=flash?"#70fff8":"#fff7c0";
    ctx.strokeStyle="#122447aa";ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(point.x,point.y,flash?8:Math.max(3,5-i*.04),0,Math.PI*2);ctx.stroke();ctx.fill();
  }
  if(prediction.hit){
    const {x,y,kind}=prediction.hit;
    ctx.strokeStyle=kind==="bomb"?"#fa6043":kind==="robot"?"#f0fd55":"#e9f8ef";
    ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,18,0,Math.PI*2);ctx.stroke();
    ctx.beginPath();ctx.moveTo(x-24,y);ctx.lineTo(x+24,y);
    ctx.moveTo(x,y-24);ctx.lineTo(x,y+24);ctx.stroke();
  }
  drawWheel(px,py,-theta,.95,upcomingShot(game).id);
  ctx.fillStyle="#fffbe4";ctx.font="900 15px system-ui";ctx.textAlign="center";
  ctx.fillText(`${Math.round(game.angle)}° · ${Math.round(game.power)}%`,a.x+90,a.y-92);
  ctx.restore();
}
function drawWheel(x,y,rotation=0,size=1,type="impact"){
  const color=SHOT_TYPES.find(kind=>kind.id===type)?.color||"#9ee6ed";
  ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(size,size);
  const disc=(r,shade)=>{ctx.fillStyle=shade;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill()};
  ctx.shadowBlur=17;ctx.shadowColor=color;disc(20,'#060d20');ctx.shadowBlur=0;
  disc(15,color);disc(12,'#233254');
  for(let i=0;i<16;i++){
    ctx.rotate(Math.PI/8);
    ctx.fillStyle=i%4?'#5c7286':color;ctx.fillRect(-2,-20,4,3);
    if(i%2===0){ctx.fillStyle='#e2ffff';ctx.fillRect(-1,-12,2,9)}
  }
  disc(7,'#0a1429');disc(5,color);disc(2,'#fff');
  ctx.restore();
}
function drawBlock(b){
  const colors={wood:["#b96d45","#f4bc78","#7a4a41"],glass:["#51c6dc","#bff9fa","#2e829d"],steel:["#537082","#c0e0e4","#334d65"]};
  const [base,light,edge]=colors[b.material];
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.angle);
  ctx.fillStyle="rgba(2,38,40,.15)";roundedRect(-b.w/2+4,-b.h/2+5,b.w,b.h,6);ctx.fill();
  ctx.fillStyle=base;roundedRect(-b.w/2,-b.h/2,b.w,b.h,5);ctx.fill();
  ctx.strokeStyle=edge;ctx.lineWidth=4;ctx.stroke();
  ctx.fillStyle=light;
  roundedRect(-b.w/2+6,-b.h/2+7,Math.max(5,b.w-12),8,3);ctx.fill();
  ctx.strokeStyle=b.material==="glass"?"rgba(255,255,255,.7)":"rgba(30,49,58,.28)";
  ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-b.w/2+9,-b.h/2+18);ctx.lineTo(b.w/2-10,b.h/2-9);ctx.stroke();
  if(b.material==="steel"){
    ctx.fillStyle="#e3f6ec";
    for(const xx of [-b.w/2+9,b.w/2-9])for(const yy of [-b.h/2+9,b.h/2-9]){
      ctx.beginPath();ctx.arc(xx,yy,2.8,0,Math.PI*2);ctx.fill();
    }
  }
  window.BiciParkArcadeArt?.material(ctx,b,[base,light,edge]);
  if(b.hp<26){ctx.strokeStyle="#132a3bbb";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-8,-b.h/2);ctx.lineTo(2,-4);ctx.lineTo(-5,8);ctx.lineTo(8,b.h/2);ctx.stroke();}
  ctx.restore();
}
function drawRobot(t){
  ctx.save();ctx.translate(t.x,t.y);
  const box=(x,y,w,h,r,color)=>{
    ctx.fillStyle=color;roundedRect(x,y,w,h,r);ctx.fill();
  };
  const black='#09152d',lime='#beff48';
  const frightened=game.phase==='flying'&&Math.abs(game.projectile?.x-t.x)<180;
  const bob=Math.sin(clock*4+t.x);
  for(const i of [-1,1]){
    box(i*10-6,11,12,8,3,black);
    box(i*10-5,13,10,3,1,'#67ac8e');
    box(i*19-4,-6+bob*2,8,15,4,black);
    box(i*19-3,-4+bob*2,6,9,3,lime);
  }
  ctx.translate(0,bob*1.6);
  box(-2,-28,4,14,2,black);
  ctx.shadowBlur=12;ctx.shadowColor=lime;
  box(-4,-31,8,8,4,lime);ctx.shadowBlur=0;
  box(-20,-19,40,35,10,black);
  box(-17,-16,34,29,8,'#75b933');box(-17,-16,34,25,8,lime);
  box(-12,-15,22,3,2,'#f3ffd1');box(-15,-10,30,17,6,black);
  for(const i of [-1,1]){
    ctx.save();ctx.translate(i*7-1,-2);ctx.rotate(i*(frightened?0:-.27));
    box(-3,-4,6,Math.cos(clock*3+t.x)>.98?2:9,3,frightened?'#ff6756':'#70fff3');
    ctx.restore();
  }
  for(let i=-1;i<=1;i++)box(i*4-1,9,2,3,1,black);
  ctx.restore();
}
function drawBomb(b){
  ctx.save();ctx.translate(b.x,b.y);
  ctx.fillStyle="#e66b52";ctx.strokeStyle="#7e2d4a";ctx.lineWidth=3;
  roundedRect(-15,-17,30,34,7);ctx.fill();ctx.stroke();
  ctx.fillStyle="#ffee9b";ctx.font="1000 18px system-ui";ctx.textAlign="center";ctx.fillText("✶",0,7);
  ctx.strokeStyle="#ffe0a8";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-12,-8);ctx.lineTo(12,-8);ctx.stroke();ctx.restore();
}
function drawShockwaves(){
  for(const ring of game.pulses){
    const t=clamp(ring.elapsed/ring.duration,0,1);
    ctx.save();
    ctx.strokeStyle=`rgba(139,255,228,${1-t})`;
    ctx.lineWidth=(1-t)*8+2;
    ctx.beginPath();
    ctx.arc(ring.x,ring.y,ring.radius*(.13+.87*t),0,Math.PI*2);
    ctx.stroke();
    ctx.fillStyle=`rgba(132,250,234,${.2*(1-t)})`;
    ctx.beginPath();ctx.arc(ring.x,ring.y,ring.radius*(.13+.87*t),0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
}
function drawDebris(){
  for(const d of game.debris){
    ctx.save();ctx.globalAlpha=clamp(d.life/d.maxLife,0,1);
    ctx.translate(d.x,d.y);
    ctx.rotate(Math.atan2(d.vy,d.vx));
    ctx.fillStyle=d.color;
    ctx.beginPath();ctx.moveTo(-d.r*3,0);ctx.lineTo(0,-d.r);
    ctx.lineTo(d.r,0);ctx.lineTo(0,d.r);ctx.fill();
    ctx.fillStyle="#fff6ca";ctx.fillRect(0,-1,d.r,2);
    ctx.restore();
  }
}
function drawBounceHalo(){
  const hit=game.projectile?.lastBounce;
  if(!hit||reducedMotion)return;
  const age=game.shotTime-hit.at;
  if(age<0||age>.32)return;
  const progress=age/.32;
  ctx.save();
  ctx.globalAlpha=(1-progress)*.78;
  ctx.lineWidth=4.5-progress*2.5;
  ctx.strokeStyle=hit.kind==="steel"?"#a6dfff":
    hit.kind==="glass"?"#bdfff3":hit.kind==="ground"?"#f1e2ad":"#ffd5a1";
  ctx.beginPath();
  ctx.arc(hit.x,hit.y,24+progress*27,0,Math.PI*2);
  ctx.stroke();
  ctx.restore();
}
function draw(){
  if(!ctx)return;
  ctx.clearRect(0,0,WORLD.width,WORLD.height);
  ctx.save();
  if(game.shake>0&&!reducedMotion){
    ctx.translate(Math.sin(game.shotTime*90)*game.shake,Math.cos(game.shotTime*67)*game.shake*.4);
  }
  backdrop();
  for(const b of game.blocks){if(!b.dead)drawBlock(b);}
  for(const b of game.bombs){if(!b.dead)drawBomb(b);}
  for(const r of game.robots){if(!r.dead)drawRobot(r);}
  drawShockwaves();
  drawSling();
  drawAim();
  const p=game.projectile;
  if(!p?.active || reducedMotion)wake.length=0;
  else if(!paused){
    wake.push({x:p.x,y:p.y});
    if(wake.length>14)wake.shift();
    ctx.save();
    wake.forEach((v,i)=>{
      ctx.globalAlpha=(i+1)/wake.length*.65;
      ctx.fillStyle=i%2?'#ff9445':'#fff47d';
      ctx.beginPath();ctx.arc(v.x,v.y,2+i*.85,0,7);ctx.fill();
    });
    ctx.restore();
  }
  if(p&&p.active)drawWheel(p.x,p.y,p.angle,1,p.type);
  drawBounceHalo();
  drawDebris();
  for(const pop of game.popups){
    ctx.save();
    const age=1-pop.life;
    ctx.globalAlpha=Math.min(1,pop.life*4);
    ctx.translate(clamp(pop.x,48,952),Math.max(55,pop.y-26-(reducedMotion?0:age*75)));
    ctx.font="italic 1000 29px system-ui";ctx.textAlign="center";
    ctx.strokeStyle="#09122d";ctx.lineWidth=6;
    ctx.fillStyle=pop.value>=650?"#caff54":"#fff3af";
    ctx.strokeText("+"+pop.value,0,0);ctx.fillText("+"+pop.value,0,0);
    ctx.restore();
  }
  if(game.phase==="won"&&!reducedMotion){
    const t=game.celebration;
    for(let i=0;i<22;i++){
      const x=(i*47+game.score*3)%1000,y=80+(i*19)%260;
      ctx.globalAlpha=Math.max(0,t/1.5);
      ctx.fillStyle=i%2?"#eafd76":"#7df7de";ctx.fillRect(x,y,7,18);
    }
    ctx.globalAlpha=1;
  }
  ctx.restore();
  window.BiciParkArcadeArt?.pixelFrame(ctx);
}
function loop(now){
  if(paused){lastFrame=now;requestAnimationFrame(loop);return;}
  if(lastFrame===null)lastFrame=now;
  const dt=Math.min((now-lastFrame)/1000,.055);
  lastFrame=now;
  if(!reducedMotion)clock+=dt;
  step(game,dt);
  if(noticeAge>0){
    noticeAge=Math.max(0,noticeAge-dt);
    if(noticeAge===0)el.notice.hidden=true;
  }
  announce();
  syncUI();
  draw();
  requestAnimationFrame(loop);
}
reset(0);
requestAnimationFrame(loop);
