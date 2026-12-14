const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const E=require('../retro-world/arcade-mode.js'),A=require('../retro-arcade/engine.js');
const ticks=(s,n,i={})=>{for(let k=0;k<n;k++)E.step(s,i,.05)};
test('arcade maze: every street is reachable in 30 procedural districts, turns and chargers work',()=>{
 for(let seed=0;seed<30;seed++){const s=E.create('maze',seed);const seen=new Set(['0,0']),q=[[0,0]];for(let ix=0;ix<q.length;ix++){const [x,y]=q[ix];for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){const a=x+dx,b=y+dy,k=a+','+b;if(s.open.has(k)&&!seen.has(k)){seen.add(k);q.push([a,b])}}}assert.equal(seen.size,s.open.size);assert.ok(s.walls.length>20);assert.equal(s.items.length,12);}
 const s=E.create('maze',53);s.rivals=[];const d=s.open.has('1,0')?'right':'down';E.act(s,d);ticks(s,6);assert.notDeepEqual({x:s.p.x,y:s.p.y},s.home);s.chargers=[{...s.p,taken:false}];ticks(s,1);assert.ok(s.freeze>0);assert.equal(s.chargers[0].taken,true);
});
test('cross hops, safe refuge and timed checkpoint racing',()=>{
 let s=E.create('cross',1);s.cars=[];E.act(s,'up');ticks(s,4);assert.equal(s.cy,1);assert.equal(s.p.y,449);s.cy=6;s.p.y=261;E.act(s,'up');ticks(s,4);assert.ok(s.refuge);assert.equal(s.score,75);s.crossTime=.02;ticks(s,1);assert.equal(s.life,2);
 s=E.create('horizon',1);s.d=798;s.sprintTime=10;ticks(s,2,{up:true});assert.ok(s.sprintTime>20);assert.equal(s.choices.length,1);
});
test('tower moving crates, polo energy, duel simulated competitor',()=>{
 let s=E.create('tower',1);const x=s.crates[0].x;ticks(s,10);assert.notEqual(s.crates[0].x,x);
 s=E.create('polo',1);assert.ok(E.act(s,'main'));assert.equal(s.charge,70);const px=s.p.x;ticks(s,4,{right:true});assert.ok(s.p.x>px);
 s=E.create('duel',1);ticks(s,50);assert.ok(s.opponent>0);assert.notEqual(s.ai.x,700);
});
test('space bolts defeat drones and eight-hit guardian; vector gravity accelerates and brakes',()=>{
 let s=E.create('cosmic',1);s.waveClock=100;s.beaconClock=100;s.objects=[{x:s.p.x,y:s.p.y-70,kind:'drone',vy:0,phase:0,hp:1}];assert.ok(E.act(s,'main'));ticks(s,6);assert.equal(s.objects.length,0);assert.ok(s.score>=55);s.rescued=12;ticks(s,1);assert.equal(s.boss,8);assert.ok(E.stats(s).includes('8/8'));
 for(let k=0;k<8;k++){s.bolts.push({x:s.guardian.x,y:s.guardian.y+31});ticks(s,1)}assert.equal(s.status,'win');
 s=E.create('gravity',1);s.rocks=[];ticks(s,10,{up:true,right:true});assert.ok(s.p.vx>0);assert.ok(s.p.angle>0);const speed=Math.hypot(s.p.vx,s.p.vy);ticks(s,10,{down:true});assert.ok(Math.hypot(s.p.vx,s.p.vy)<speed);assert.ok(E.act(s,'main'));
});
test('falling cargo completes a line and rhythm uses four direct lanes',()=>{
 let s=E.create('blocks',1);s.cargo[E.FH-1]=[1,1,1,0,0,1,1,1];s.piece={x:3,y:0,shape:[[0,0],[1,0]],color:2};assert.ok(E.act(s,'up'));assert.equal(s.shipments,1);assert.ok(s.cargo[E.FH-1].every(x=>x===0));
 s=E.create('beat',1);assert.equal(new Set(s.notes.map(n=>n.lane)).size,4);for(const n of s.notes){s.t=n.t;assert.ok(E.act(s,['left','up','down','right'][n.lane]))}assert.equal(s.hits,40);s.t=s.notes.at(-1).t+1;ticks(s,1);assert.equal(s.status,'win');
});
test('express animated delivery, BMX obstacle and airborne avoidance, downhill trick and checkpoint',()=>{
 let s=A.create('express',5,0,true);const p=s.objects.find(o=>o.kind==='stop');s.x=p.x;s.d=p.d-20;assert.ok(A.action(s,'main'));assert.equal(s.tosses[0].success,true);
 s=A.create('bmx',5,0,true);let h=s.hazards[0];s.x=h.x;s.d=h.d-1;s.speed=50;A.step(s,{},.05);assert.ok(h.done);assert.ok(s.energy<100);
 h=s.hazards[1];s.x=h.x;s.d=h.d-1;s.speed=50;A.action(s,'main');const energy=s.energy;A.step(s,{},.05);assert.ok(s.energy>=energy);assert.ok(s.score>=45);
 s=A.create('ridge',5,0,true);s.objects=[];s.d=499;A.action(s,'main');for(let i=0;i<16;i++)A.step(s,{right:true,up:true},.05);assert.ok(s.stunts>=1);assert.ok(s.checkpoint>500);
});
test('all ten new canvas variants run and switch to earlier editions through actual DOM',()=>{
 const dir=path.join(__dirname,'../retro-world');for(const id of Object.keys(E.G)){const dom=new JSDOM(fs.readFileSync(path.join(dir,'index.html'),'utf8'),{url:'https://example.test/retro-world/?game='+id,runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window,d=w.document;const c=new Proxy({}, {get:(t,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});w.HTMLCanvasElement.prototype.getContext=()=>c;w.scrollTo=()=>{};let frame;w.requestAnimationFrame=fn=>{frame=fn;return 1};for(const f of ['engine.js','arcade-mode.js','render.js','game.js'])w.eval(fs.readFileSync(path.join(dir,f),'utf8'));assert.equal(d.querySelector('#world').width,640);d.querySelector('#start').click();for(let i=0;i<10;i++)frame(1000+i*30);d.querySelector('#styleSwitch').click();assert.equal(d.querySelector('#world').width,960);d.querySelector('#styleSwitch').click();assert.equal(d.querySelector('#world').width,640);dom.window.close();}
});
