(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PenguinPedal=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function random(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function terrain(x){return 400+18*Math.sin(x/250)+12*Math.sin(x/103)}
function create(seed=1){const rng=random(seed);let pads=[];for(let x=360;x<12000;x+=240+rng()*260)pads.push({x:Math.round(x),used:false,kind:rng()<.45?'crystal':'spring'});return {phase:'ready',seed,angle:38,power:0,charge:0,x:0,y:terrain(0),vx:0,vy:0,rotation:0,distance:0,maxSpeed:0,boosts:2,bounces:0,combo:0,pads,effects:[],time:0,tuck:0,rolling:false,reason:''}}
function aim(s,delta){if(s.phase==='ready'||s.phase==='charging')s.angle=clamp(s.angle+delta,20,65)}
function charge(s){if(s.phase==='ready'){s.phase='charging';s.charge=0;s.power=.12}}
function launch(s){if(s.phase!=='charging')return false;const speed=340+s.power*640,a=s.angle*Math.PI/180;s.x=0;s.y=terrain(0)-24;s.vx=speed*Math.cos(a);s.vy=-speed*Math.sin(a);s.phase='flight';s.maxSpeed=speed;s.effects.push({x:s.x,y:s.y,type:'launch'});return true}
function action(s){if(s.phase!=='flight'||s.rolling)return false;const gap=terrain(s.x)-s.y;if(s.vy>0&&gap<105&&gap>=0){s.tuck=.35;return true}if(s.boosts>0){s.boosts--;s.vx+=150;s.vy=Math.min(s.vy,-115);s.effects.push({x:s.x,y:s.y,type:'boost'});return true}return false}
function step(s,dt){dt=clamp(Number(dt)||0,0,.033);if(s.phase==='charging'){s.charge+=dt;s.power=.12+.88*(1-Math.abs(1-(s.charge%2)/1));return}if(s.phase!=='flight')return;s.time+=dt;s.tuck=Math.max(0,s.tuck-dt);const prev=s.y;s.vx=Math.max(0,s.vx*(1-dt*(s.rolling?.55:.035)));if(!s.rolling){s.vy+=530*dt;s.y+=s.vy*dt;s.rotation=clamp(s.vy/600,-.65,.85)}s.x+=s.vx*dt;s.distance=Math.max(s.distance,Math.floor(s.x/2.5));s.maxSpeed=Math.max(s.maxSpeed,Math.hypot(s.vx,s.vy));
 const ground=terrain(s.x);if(s.rolling)s.y=ground;else if(s.y>=ground&&s.vy>=0){s.y=ground;s.bounces++;const perfect=s.tuck>0;s.combo=perfect?s.combo+1:0;const bounce=Math.abs(s.vy)*(perfect?.78:.49);s.vx*=perfect?.97:.82;s.effects.push({x:s.x,y:s.y,type:perfect?'perfect':'snow'});s.tuck=0;if(bounce<48){s.rolling=true;s.vy=0;s.rotation=0}else{s.vy=-bounce}}
 for(const p of s.pads){if(p.used||Math.abs(p.x-s.x)>32||Math.abs(s.y-ground)>75)continue;p.used=true;if(p.kind==='crystal'){s.boosts=Math.min(3,s.boosts+1);s.effects.push({x:p.x,y:ground,type:'crystal'})}else{s.rolling=false;s.vy=-Math.max(260,Math.abs(s.vy));s.vx+=100;s.effects.push({x:p.x,y:ground,type:'spring'})}}
 if(s.effects.length>45)s.effects.splice(0,s.effects.length-45);
 if((s.rolling&&s.vx<18)||s.time>55||s.x>=12500){s.phase='result';s.reason='Arribada!';s.vx=s.vy=0}
}
return {create,terrain,aim,charge,launch,action,step}
});
