(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PenguinPedal=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const WORLDS={
 snow:{name:'Cims de gebre',animal:'Guineu àrtica',gravity:530,drag:.035,roll:.55,bounce:.49,goal:1600},
 canyon:{name:'Congost vermell',animal:'Llebre del desert',gravity:560,drag:.047,roll:.68,bounce:.54,goal:1450},
 aurora:{name:'Nit d’aurora',animal:'Mussol de les neus',gravity:470,drag:.03,roll:.46,bounce:.46,goal:1900}
};
const BIKES={
 classic:{name:'Polar BMX',color:'#ffc44d',unlock:0,power:1,drag:1,bounce:1,capacity:3,boosts:2,note:'Equilibri i control'},
 rocket:{name:'Coet Trail',color:'#ff6d74',unlock:650,power:1.10,drag:1.12,bounce:1,capacity:2,boosts:2,note:'Més potència inicial'},
 glacier:{name:'Glacera MTB',color:'#4ce6dc',unlock:1400,power:.96,drag:.72,bounce:1.10,capacity:3,boosts:2,note:'Conserva velocitat i millora els rebots'},
 aurora:{name:'Aurora Aero',color:'#c7a2ff',unlock:2500,power:1.04,drag:.83,bounce:1.05,capacity:4,boosts:3,note:'Més impulsos i menys resistència'}
};
const choice=(obj,id,fallback)=>Object.hasOwn(obj,id)?id:fallback;
function random(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function terrain(x,world='snow'){if(world==='canyon')return 400+28*Math.sin(x/330)+20*Math.sin(x/151);if(world==='aurora')return 400+20*Math.sin(x/390)+15*Math.sin(x/165);return 400+18*Math.sin(x/250)+12*Math.sin(x/103)}
// Keep the seeded route continuous beyond the original 5 km boundary.
function extendRoute(s,until){
 const r=s.route;
 while(r.nextX<until){
  const n=r.rng(),kind=r.index%7===5?'animal':r.index%7===3?'obstacle':n<.48?'crystal':'spring';
  s.pads.push({x:Math.round(r.nextX),used:false,kind});r.index++;r.nextX+=240+r.rng()*250
 }
}
function create(seed=1,config={}){
 const world=choice(WORLDS,config.world,'snow'),bike=choice(BIKES,config.bike,'classic');
 const s={phase:'ready',seed,world,bike,angle:38,power:0,charge:0,x:0,y:terrain(0,world),vx:0,vy:0,rotation:0,distance:0,maxSpeed:0,boosts:BIKES[bike].boosts,bounces:0,perfects:0,combo:0,maxCombo:0,crystals:0,animals:0,obstacles:0,pads:[],route:{rng:random(seed),nextX:360,index:0},effects:[],time:0,tuck:0,rolling:false,reason:''};
 extendRoute(s,12000);return s
}
// Gradual loss of momentum on exceptionally long flights prevents endless
// automatic bouncing, without cutting the attempt off in mid-air.
function wear(s){return Math.max(0,(s.distance-5000)/5000)}
function impulse(s){return 1/(1+.40*wear(s))}
function ground(s,x=s.x){return terrain(x,s.world)}
function aim(s,delta){if((s.phase==='ready'||s.phase==='charging')&&Number.isFinite(delta))s.angle=clamp(s.angle+delta,20,65)}
function charge(s){if(s.phase==='ready'){s.phase='charging';s.charge=0;s.power=.12}}
function launch(s){if(s.phase!=='charging')return false;const speed=(340+s.power*640)*BIKES[s.bike].power,a=s.angle*Math.PI/180;s.x=0;s.y=ground(s,0)-24;s.vx=speed*Math.cos(a);s.vy=-speed*Math.sin(a);s.phase='flight';s.maxSpeed=speed;s.effects.push({x:s.x,y:s.y,type:'launch'});return true}
function canTuck(s){const gap=ground(s)-s.y;return s.phase==='flight'&&!s.rolling&&s.vy>0&&gap>=0&&gap<=Math.min(105,s.vy*.31+WORLDS[s.world].gravity*.048)}
function action(s){if(s.phase!=='flight')return false;if(canTuck(s)){s.tuck=.35;return true}if(s.boosts>0){s.boosts--;s.rolling=false;s.vx+=150*impulse(s);s.vy=Math.min(s.vy,-115*impulse(s));s.effects.push({x:s.x,y:s.y,type:'boost'});return true}return false}
function medal(s){const target=WORLDS[s.world].goal;return s.distance>=target?'Or':s.distance>=target*.65?'Plata':s.distance>=target*.35?'Bronze':'—'}
function step(s,dt){
 dt=clamp(Number(dt)||0,0,.033);if(s.phase==='charging'){s.charge+=dt;s.power=.12+.88*(1-Math.abs(1-(s.charge%2)/1));return}if(s.phase!=='flight')return;
 const world=WORLDS[s.world],bike=BIKES[s.bike],previousX=s.x,previousY=s.y;
 s.time+=dt;s.tuck=Math.max(0,s.tuck-dt);s.vx=Math.max(0,s.vx*(1-dt*((s.rolling?world.roll:world.drag)*bike.drag+(s.rolling?.08:.035)*wear(s))));if(!s.rolling){s.vy+=world.gravity*dt;s.y+=s.vy*dt;s.rotation=clamp(s.vy/600,-.65,.85)}s.x+=s.vx*dt;s.distance=Math.max(s.distance,Math.floor(s.x/2.5));s.maxSpeed=Math.max(s.maxSpeed,Math.hypot(s.vx,s.vy));
 extendRoute(s,s.x+2500);while(s.pads.length&&s.pads[0].x<s.x-1600)s.pads.shift();
 const floor=ground(s);if(s.rolling)s.y=floor;else if(s.y>=floor&&s.vy>=0){s.y=floor;s.bounces++;const perfect=s.tuck>0;s.combo=perfect?s.combo+1:0;if(perfect){s.perfects++;s.maxCombo=Math.max(s.maxCombo,s.combo)}const bounce=Math.abs(s.vy)*Math.min(.88,(perfect?.78:world.bounce)*bike.bounce);s.vx*=perfect?.97:.82;s.effects.push({x:s.x,y:s.y,type:perfect?'perfect':'snow'});s.tuck=0;if(bounce<48){s.rolling=true;s.vy=0;s.rotation=0}else{s.vy=-bounce}}
 for(const p of s.pads){
  if(p.used||p.x<previousX-30||p.x>s.x+30)continue;
  const fraction=s.x===previousX?1:clamp((p.x-previousX)/(s.x-previousX),0,1),y=previousY+(s.y-previousY)*fraction,height=ground(s,p.x)-y;
  const reach=p.kind==='obstacle'?32:p.kind==='animal'?85:75;if(height>reach||height < -60)continue;
  p.used=true;
  if(p.kind==='crystal'){s.crystals++;s.boosts=Math.min(bike.capacity,s.boosts+1)}
  else if(p.kind==='obstacle'){s.obstacles++;s.vx*=.68;s.combo=0;s.rolling=false;s.vy=-Math.max(90,Math.abs(s.vy)*.38)}
  else if(p.kind==='animal'){s.animals++;s.rolling=false;s.vx+=215*impulse(s);s.vy=-Math.max(315*impulse(s),Math.abs(s.vy));}
  else {s.rolling=false;s.vy=-Math.max(260*impulse(s),Math.abs(s.vy));s.vx+=100*impulse(s)}
  s.effects.push({x:p.x,y:ground(s,p.x),type:p.kind})
 }
 if(s.effects.length>45)s.effects.splice(0,s.effects.length-45);
 if(s.rolling&&s.vx<18){s.phase='result';s.reason='Vol completat!';s.vx=s.vy=0;s.y=ground(s);s.rotation=0}
}
const PROFILE_KEY='bicipark.penguin.profile.v2';
function emptyProfile(){return {best:0,worlds:{},cups:{},runs:0,total:0}}
function number(n){return Number.isFinite(n)?clamp(Math.floor(n),0,100000000):0}
function profile(storage){let p=emptyProfile();try{const old=number(Number(storage?.getItem('bicipark.penguin.best')));p.best=old;p.worlds.snow=old;const v=JSON.parse(storage?.getItem(PROFILE_KEY)||'{}');p.best=Math.max(p.best,number(v.best));p.runs=number(v.runs);p.total=number(v.total);for(const w of Object.keys(WORLDS)){p.worlds[w]=Math.max(number(p.worlds[w]),number(v.worlds?.[w]));p.best=Math.max(p.best,p.worlds[w]);if(Array.isArray(v.cups?.[w]))p.cups[w]=v.cups[w].filter(Number.isFinite).map(number).sort((a,b)=>b-a).slice(0,5)}}catch{}return p}
function saveProfile(storage,p){try{storage?.setItem(PROFILE_KEY,JSON.stringify(p));return true}catch{return false}}
function unlocked(p,bike){return Object.hasOwn(BIKES,bike)&&p.best>=BIKES[bike].unlock}
function recordRun(p,s){const d=number(s.distance);p.best=Math.max(p.best,d);p.worlds[s.world]=Math.max(number(p.worlds[s.world]),d);p.total+=d;p.runs++}
function createCup(){return {results:[],best:0,done:false}}
function cupAttempt(c,d){if(c.done)return false;const score=number(d);c.results.push(score);c.best=Math.max(c.best,score);c.done=c.results.length===3;return true}
function recordCup(p,world,c){if(!c.done||!Object.hasOwn(WORLDS,world))return false;p.cups[world]=[...(p.cups[world]||[]),c.best].sort((a,b)=>b-a).slice(0,5);return true}
return {WORLDS,BIKES,create,terrain,ground,aim,charge,launch,action,canTuck,step,medal,profile,saveProfile,unlocked,recordRun,createCup,cupAttempt,recordCup}
});
