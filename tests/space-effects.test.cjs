const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const FX=require('../js/games/space-effects.js'),E=require('../cosmic-pedal/engine.js'),R=require('../retro-world/arcade-mode.js'),L=require('../retro-world/engine.js');
test('effects distinguish sparks, explosions, and boss destruction; expire and cap resources',()=>{
 const fx=FX.create(),event={x:200,y:130,color:'#ff9b8a'};
 fx.add({...event,type:'spark'});const tiny=fx.counts().particles;
 fx.clear();fx.add({...event,type:'burst'});const normal=fx.counts().particles;assert.ok(normal>tiny);
 fx.clear();fx.add({...event,type:'boss'});assert.ok(fx.counts().particles>normal);
 for(let i=0;i<200;i++)fx.add({...event,type:'boss'});assert.ok(fx.counts().particles<=FX.MAX_PARTICLES);assert.ok(fx.counts().blasts<=FX.MAX_BLASTS);
 let arcs=0,gradients=0,saves=0;const c=new Proxy({}, {get(t,k){if(k==='createRadialGradient')return()=>{gradients++;return {addColorStop(){}}};if(k==='arc')return()=>arcs++;if(k==='save')return()=>saves++;if(k==='restore')return()=>saves--;return()=>{}},set:()=>true});fx.draw(c);assert.ok(arcs>0&&gradients>0);assert.equal(saves,0);
 for(let i=0;i<40;i++)fx.step(.05);assert.deepEqual(fx.counts(),{blasts:0,particles:0});
});
test('reduced motion uses substantially fewer particles, expires rapidly, rejects invalid positions',()=>{
 const a=FX.create(),b=FX.create(true),e={type:'boss',x:1,y:2,color:'#ff9b8a'};a.add(e);b.add(e);assert.ok(b.counts().particles<a.counts().particles/3);b.add({type:'burst',x:NaN,y:1});assert.equal(b.counts().blasts,1);for(let i=0;i<8;i++)b.step(.05);assert.deepEqual(b.counts(),{blasts:0,particles:0});
});
test('Cosmic Pedal emits one explosion per drone and a bigger boss effect; pulse intercepts projectiles',()=>{
 const s=E.start(5);s.wave=4;E.spawn(s);s.enemies=s.enemies.filter(e=>e.type==='boss');const b=s.enemies[0];b.hp=2;s.enemyDelay=100;
 s.shotsFired=[{x:b.x,y:b.y,vx:0,vy:0,r:4}];E.step(s);assert.equal(b.hp,1);assert.ok(s.events.some(e=>e.type==='spark'));assert.ok(!s.events.some(e=>e.type==='boss'));
 s.shotsFired=[{x:b.x,y:b.y,vx:0,vy:0,r:4},{x:b.x,y:b.y,vx:0,vy:0,r:4}];E.step(s);assert.equal(s.events.filter(e=>e.type==='boss').length,1);assert.equal(s.kills,1);assert.ok(s.events.find(e=>e.type==='boss').size>50);
 const q=E.start(8);q.charge=100;q.hazards=[{x:35,y:30,color:'#ab81ff'}];assert.ok(E.pulse(q));assert.ok(q.events.some(e=>e.type==='intercept'&&e.x===35));assert.equal(q.hazards.length,0);
});
test('Retro arcade and legacy emit animated explosions on real collision events before victory',()=>{
 let s=R.create('cosmic',1);s.beaconClock=s.waveClock=100;s.enemyShots=[];s.objects=[{x:s.p.x,y:s.p.y-70,kind:'drone',vy:0,phase:0,hp:1}];R.act(s,'main');for(let i=0;i<6;i++)R.step(s,{},.05);assert.equal(s.effects.filter(e=>e.type==='burst').length,1);
 s.rescued=12;R.step(s,{},.05);s.boss=1;s.bolts=[{x:s.guardian.x,y:s.guardian.y+31},{x:s.guardian.x,y:s.guardian.y+31}];R.step(s,{},.05);assert.equal(s.status,'win');assert.equal(s.effects.filter(e=>e.type==='boss').length,1);
 s=L.create('cosmic',1);s.rescued=12;L.step(s,{},.05);s.boss=1;s.pulses=[{x:s.guardian.x,y:s.guardian.y,r:10,life:.5,hit:[]}];L.step(s,{},.05);assert.equal(s.status,'win');assert.equal(s.effects.filter(e=>e.type==='boss').length,1);
});
test('shared effects are available offline in both upgraded games',()=>{const root=path.join(__dirname,'..');for(const f of ['cosmic-pedal/index.html','retro-world/index.html','sw.js'])assert.match(fs.readFileSync(path.join(root,f),'utf8'),/space-effects\.js\?v=1/)});
test('both published page script sequences draw through the actual DOM with the shared effects loaded',()=>{
 const {JSDOM}=require('jsdom'),root=path.join(__dirname,'..');for(const [folder,query] of [['cosmic-pedal',''],['retro-world','?game=cosmic']]){
  const html=fs.readFileSync(path.join(root,folder,'index.html'),'utf8'),dom=new JSDOM(html,{url:'https://example.test/'+folder+'/'+query,pretendToBeVisual:true,runScripts:'outside-only'}),w=dom.window;let frame;
  w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.requestAnimationFrame=fn=>{frame=fn;return 1};
  const context=new Proxy({}, {get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});w.HTMLCanvasElement.prototype.getContext=()=>context;
  for(const m of html.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g))w.eval(fs.readFileSync(path.resolve(root,folder,m[1]),'utf8'));
  assert.ok(w.BiciSpaceFX);w.document.querySelector('#start').click();w.dispatchEvent(new w.KeyboardEvent('keydown',{key:' '}));
  for(let i=0;i<200;i++)frame(1000+i*30);
  assert.ok(Number(w.document.querySelector('#score').textContent)>0);w.dispatchEvent(new w.KeyboardEvent('keyup',{key:' '}));w.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));
  assert.equal(w.document.querySelector('#overlay').hidden,false);dom.window.close();
 }
});
