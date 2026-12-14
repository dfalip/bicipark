const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('../pedal-estellar/engine.js');
const run=(s,i,seconds)=>{for(let n=0;n<Math.round(seconds*60);n++)E.step(s,i,1/60)};
test('four directional controls, ground jump and air flight have real velocities and energy cost',()=>{
 const s=E.create(),p=s.p,y=p.y;run(s,{right:true},.5);assert.ok(p.x>106);const x=p.x;run(s,{left:true},1.3);assert.ok(p.x<x);p.x=200;p.vx=0;p.y=E.ground(E.LEVELS[0],200);p.grounded=true;run(s,{up:true},.2);assert.ok(p.y<y-25);run(s,{},1);assert.ok(p.grounded);const before=s.energy;run(s,{fly:true},.7);assert.ok(p.flying&&s.energy<before&&p.y<400);const vy=p.vy;run(s,{down:true},.3);assert.ok(p.vy>vy);run(s,{},1.9);assert.ok(p.grounded);assert.ok(s.energy>before-12);
});
test('crystals collect once, rings refill energy, checkpoint and gaps work',()=>{
 const s=E.create(),l=E.LEVELS[0],o=s.objects.find(o=>o.type==='crystal');s.p.x=o.x;s.p.y=o.y+27;s.p.grounded=false;E.step(s,{},.01);assert.equal(s.fragments,1);const score=s.score;E.step(s,{},.01);assert.equal(s.score,score);
 const ring=s.objects.find(o=>o.type==='ring');s.energy=30;s.p.x=ring.x;s.p.y=ring.y+27;s.p.grounded=false;s.p.vy=0;E.step(s,{},.01);assert.equal(s.rings,1);assert.equal(s.energy,60);
 s.p.x=l.checkpoint;s.p.y=E.ground(l,s.p.x);s.p.grounded=true;s.p.vy=0;E.step(s,{},.01);assert.ok(s.checkpointLit);s.p.x=(l.gaps[0][0]+l.gaps[0][1])/2;s.p.y=E.H+60;s.p.grounded=false;E.step(s,{},.01);assert.equal(s.lives,2);assert.equal(s.p.x,l.checkpoint);
});
test('gate requires three fragments and allows return',()=>{
 const s=E.create(),l=E.LEVELS[0];s.p.x=l.length-35;s.p.y=E.ground(l,s.p.x);s.p.grounded=true;E.step(s);assert.equal(s.level,0);assert.match(s.notice,/necessita/);run(s,{left:true},1);assert.ok(s.p.x<l.length-100);s.fragments=3;s.p.x=l.length-35;s.p.y=E.ground(l,s.p.x);s.p.grounded=true;E.step(s);assert.equal(s.level,1);assert.equal(s.fragments,0);
});
test('a player following visible terrain can complete all three levels and win',()=>{
 const s=E.create();for(let t=0;t<5000&&s.status==='play';t++){
  const l=E.LEVELS[s.level],p=s.p,obstacle=s.objects.find(o=>o.type==='hurdle'&&o.x-p.x>0&&o.x-p.x<90),gap=l.gaps.find(([a,b])=>p.x>a-85&&p.x<b+20),high=s.objects.find(o=>o.type==='crystal'&&!o.taken&&o.y<E.floorY(l,o.x)-80&&o.x-p.x>0&&o.x-p.x<82);
  E.step(s,{right:true,up:!!(obstacle||gap||high),fly:!!gap&&(p.y>240||p.vy>5),down:!gap&&p.y<E.floorY(l,p.x)-100&&p.vy>0},1/60);
 }
 assert.equal(s.status,'win');assert.equal(s.level,2);assert.ok(s.totalFragments>=9);assert.ok(s.score>2500);
 const snapshot=JSON.stringify(s);run(s,{right:true,fly:true},2);assert.equal(JSON.stringify(s),snapshot);
});
test('all script assets render, play, respond to keyboard and pause through the actual DOM',()=>{
 const {JSDOM}=require('jsdom'),dir=path.join(__dirname,'../pedal-estellar'),html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),dom=new JSDOM(html,{url:'https://example.test/pedal-estellar/',pretendToBeVisual:true,runScripts:'outside-only'}),w=dom.window;let frame;
 w.matchMedia=()=>({matches:false});w.requestAnimationFrame=fn=>{frame=fn;return 1};const c=new Proxy({}, {get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});w.HTMLCanvasElement.prototype.getContext=()=>c;
 for(const f of ['engine.js','render.js','game.js'])w.eval(fs.readFileSync(path.join(dir,f),'utf8'));
 const $=id=>w.document.getElementById(id);$('start').click();assert.equal($('overlay').hidden,true);
 w.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight'}));for(let i=0;i<42;i++)frame(1000+i*30);assert.ok(Number($('score').textContent)>0);
 w.dispatchEvent(new w.KeyboardEvent('keyup',{key:'ArrowRight'}));w.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));assert.equal($('overlay').hidden,false);assert.equal($('title').textContent,'La nit t’espera.');$('start').click();assert.equal($('overlay').hidden,true);dom.window.close();
});
test('game is linked in catalog and includes all offline assets',()=>{const root=path.join(__dirname,'..');for(const file of ['index.html','explora/data/modules.js','sw.js'])assert.match(fs.readFileSync(path.join(root,file),'utf8'),/pedal-estellar\//)});
