const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
const E=require('../retro-arcade/engine.js');
function until(s,fn,steps=2000,input={}){for(let i=0;i<steps&&s.status==='play'&&!fn();i++)E.step(s,input,.05)}
test('Velo Express: accurate deliveries, missed stops, obstacle impacts and completion',()=>{
 const s=E.create('express',1),stops=s.objects.filter(o=>o.kind==='stop');
 s.d=stops[0].d;s.x=stops[0].x;assert.equal(E.action(s,'main'),true);assert.equal(s.delivered,1);assert.equal(s.score,150);
 assert.equal(E.action(s,'main'),false);s.cooldown=0;s.x=stops[1].x;s.d=stops[1].d-30;assert.equal(E.action(s,'main'),false);
 s.d=stops[1].d+19;E.step(s,{},.05);assert.equal(s.missed,1);
 const obstacle=s.objects.find(o=>o.kind==='obstacle'&&!o.done&&o.d>s.d);s.x=obstacle.x;s.d=obstacle.d-1;E.step(s,{},.05);assert.equal(s.health,2);
 s.delivered=8;s.d=s.length-1;E.step(s,{},.05);assert.equal(s.status,'win');
});
test('BMX Flow: pedaling, rivals, directional movement, ramp boost and finishing rank',()=>{
 const s=E.create('bmx',2);for(let i=0;i<20;i++)E.step(s,{up:true,right:true},.05);
 assert.ok(s.speed>40&&s.x>.8&&s.energy<100);assert.ok(s.rivals.every(r=>r.d>0));
 s.d=s.ramps[0].d;s.energy=60;assert.equal(E.action(s,'main'),true);assert.equal(s.tricks,1);assert.equal(s.energy,84);assert.ok(s.boost>0);assert.equal(E.action(s,'main'),false);
 s.d=s.length-1;s.rivals[0].d=s.length;s.rivals[1].d=s.length;s.rivals[2].d=2;E.step(s,{},.05);assert.equal(s.place,3);assert.equal(E.rank(s),3);
});
test('Ridge Rush: gates, impacts, jumping and timed finish',()=>{
 const s=E.create('ridge',3);let gate=s.objects.find(o=>o.kind==='gate');s.d=gate.d-1;s.x=gate.x;E.step(s,{},.05);assert.equal(s.gates,1);
 const rock=s.objects.find(o=>o.kind==='rock');s.d=rock.d-1;s.x=rock.x;E.step(s,{},.05);assert.equal(s.health,80);assert.equal(s.penalty,3);
 const next=s.objects.find(o=>o.kind==='rock'&&!o.done);s.d=next.d-1;s.x=next.x;E.action(s,'main');E.step(s,{},.05);assert.equal(s.health,80);
 s.d=s.length-1;E.step(s,{},.05);assert.equal(s.status,'win');assert.ok(s.score>0);
});
function obj(type,x,y){return {type,x,y,r:25,vx:0,vy:0,rot:0,spin:0}}
test('Fruit Sprint: falling physics, accurate swipe, unique cuts, supply basket, metal penalty',()=>{
 const s=E.create('fruit',4);until(s,()=>s.objects.length>0,20);assert.ok(s.objects.length);const y=s.objects[0].y;E.step(s,{},.05);assert.ok(s.objects[0].y>y);
 s.objects=s.request.map((type,i)=>obj(type,200+i*100,210));
 assert.equal(E.cut(s,{x:50,y:100},{x:500,y:100}),0);
 assert.equal(E.cut(s,{x:170,y:210},{x:430,y:210}),3);assert.equal(s.baskets,1);assert.equal(s.parts.length,6);assert.equal(s.bestCombo,3);
 assert.equal(E.cut(s,{x:170,y:210},{x:430,y:210}),0);
 s.objects=[obj(-1,400,300)];E.cut(s,{x:370,y:300},{x:430,y:300});assert.equal(s.health,4);assert.equal(s.combo,0);
 s.objects=Array.from({length:5},()=>obj(0,100,590));E.step(s,{},.05);assert.equal(s.health,3);
 s.time=59.99;E.step(s,{},.05);assert.equal(s.status,'win');
});
test('Each mode opens from its deep link, starts, pauses, resumes and switches',()=>{
 for(const id of Object.keys(E.games)){
  const dir=path.join(__dirname,'../retro-arcade');
  const dom=new JSDOM(fs.readFileSync(path.join(dir,'index.html'),'utf8'),{url:'https://example.test/retro-arcade/?game='+id,runScripts:'outside-only',pretendToBeVisual:true});
  const w=dom.window,d=w.document;let frame;
  const context=new Proxy({}, {get:(t,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
  w.HTMLCanvasElement.prototype.getContext=()=>context;
  w.requestAnimationFrame=fn=>{frame=fn;return 1};
  w.eval(fs.readFileSync(path.join(dir,'engine.js'),'utf8'));w.eval(fs.readFileSync(path.join(dir,'game.js'),'utf8'));
  assert.equal(d.querySelector('#name').textContent,E.games[id].name);assert.equal(d.querySelector('button[data-game="'+id+'"]').getAttribute('aria-pressed'),'true');
  d.querySelector('#start').click();assert.equal(d.querySelector('#overlay').hidden,true);
  frame(1000);frame(1030);assert.equal(d.querySelector('#pause').disabled,false);
  w.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));assert.equal(d.querySelector('#overlayTitle').textContent,'Partida pausada');
  d.querySelector('#start').click();assert.equal(d.querySelector('#overlay').hidden,true);
  w.dispatchEvent(new w.Event('blur'));assert.equal(d.querySelector('#overlay').hidden,false);
  const other=id==='fruit'?'bmx':'fruit';d.querySelector('button[data-game="'+other+'"]').click();assert.equal(d.querySelector('#name').textContent,E.games[other].name);
  dom.window.close();
 }
});
