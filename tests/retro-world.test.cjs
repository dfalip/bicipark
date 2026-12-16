const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const E=require('../retro-world/engine.js'),A=require('../retro-arcade/engine.js');
function ticks(s,n,input={}){for(let i=0;i<n;i++)E.step(s,input,.05)}
test('Bike Maze moves between cells, collects contracts and starts the next district',()=>{
 const s=E.create('maze',5);const x=s.p.x;ticks(s,8,{right:true});assert.ok(s.p.x>x);assert.ok(E.act(s,'main'));assert.ok(s.boost>0);
 s.rivals=[];s.items=[{x:s.p.x,y:s.p.y,taken:false}];E.step(s,{},.05);assert.equal(s.collected,1);assert.equal(s.score,50);
 s.collected=12;s.p={...s.home};s.mazeTarget=null;E.step(s,{},.05);assert.equal(s.level,2);assert.equal(s.items.length,12);
});
test('Bike Cross holds the red crossing, horn works and advancing loads another level',()=>{
 const s=E.create('cross',5);s.cars=[];s.t=5;s.p.y=451;E.step(s,{up:true},.05);assert.equal(s.p.y,449);assert.ok(E.act(s,'main'));assert.ok(s.horn);
 s.t=0;s.p.y=49;E.step(s,{up:true},.05);assert.equal(s.level,2);assert.equal(s.p.y,497);
});
test('Pedal Horizon changes gear, chooses alternative route, navigates pickups and finishes',()=>{
 const s=E.create('horizon',5);assert.equal(E.act(s,'main'),true);assert.equal(s.gear,2);s.d=799;s.x=-.8;E.step(s,{up:true},.05);assert.equal(s.route,1);
 const o=s.objects.find(v=>v.kind==='boost'&&v.d>s.d);s.d=o.d-1;s.x=o.x;s.speed=70;E.step(s,{},.05);assert.ok(s.boost>0);assert.equal(s.energy,100);
 s.d=s.length-1;E.step(s,{},.05);assert.equal(s.status,'win');assert.ok(s.place>=1);
});
test('Bike Tower jumps from ground, collects tools and reaches the rooftop',()=>{
 const s=E.create('tower',5);assert.ok(E.act(s,'main'));const y=s.p.y;ticks(s,5);assert.ok(s.p.y<y);assert.equal(E.act(s,'main'),false);
 const f=s.platforms[3];s.p.x=f.x+f.w/2;s.p.y=f.y-18;s.p.vy=35;s.camera=s.p.y-280;E.step(s,{},.05);assert.equal(s.high,3);assert.equal(s.checkpoint,3);assert.equal(s.tools,1);
 const roof=s.platforms[12];s.p.x=roof.x+roof.w/2;s.p.y=roof.y-18;s.p.vy=35;s.camera=s.p.y-280;E.step(s,{},.05);assert.equal(s.status,'win');
});
test('Bike Polo Arena moves teammates, kicks the ball and registers goals',()=>{
 const s=E.create('polo',5);const ax=s.ally.x;ticks(s,4,{right:true});assert.notEqual(s.ally.x,ax);
 s.p.x=500;s.p.y=270;s.p.angle=Math.PI/2;s.ball.x=525;s.ball.y=270;s.lastKick=0;assert.ok(E.act(s,'main'));assert.ok(s.ball.vx>0);
 s.ball.x=937;s.ball.y=270;s.ball.vx=100;s.ball.vy=0;E.step(s,{},.05);assert.equal(s.for,1);
 s.t=74.99;E.step(s,{},.05);assert.equal(s.status,'win');
});
test('BMX Duel performs a full rotation and clean landing during a timed contest',()=>{
 const s=E.create('duel',5);s.x=190;assert.ok(E.act(s,'main'));assert.equal(E.act(s,'main'),false);ticks(s,15,{right:true});ticks(s,16);assert.ok(s.tricks>=1);assert.ok(s.score>=250);assert.ok(s.stamina>0);
});
test('Cosmic Pedal Evolution rescues beacons, emits energy pulses and defeats final guardian',()=>{
 const s=E.create('cosmic',5);s.objects=[{x:s.p.x,y:s.p.y,kind:'beacon',vy:0}];E.step(s,{},.05);assert.equal(s.rescued,1);assert.ok(E.act(s,'main'));assert.equal(s.energy,78);
 s.rescued=12;E.step(s,{},.05);assert.equal(s.boss,5);assert.ok(s.guardian);
 for(let j=0;j<5;j++){const x=480+Math.sin((s.t+.05)*1.8)*250,y=130+Math.sin((s.t+.05)*.9)*38;s.pulses.push({x,y,r:20,life:.4,hit:[]});E.step(s,{},.05)}assert.equal(s.status,'win');
});
test('Gravity Bike accelerates, brakes inertia and wins after salvage at the base',()=>{
 const s=E.create('gravity',5);s.rocks=[];ticks(s,8,{right:true});assert.ok(s.p.vx>0);const v=s.p.vx;assert.ok(E.act(s,'main'));assert.ok(s.p.vx<v*.2);
 s.parts=[{x:s.p.x,y:s.p.y,taken:false}];E.step(s,{},.05);assert.equal(s.collected,1);
 s.collected=10;s.p={...s.home,vx:0,vy:0};E.step(s,{},.05);assert.equal(s.status,'win');
});
test('Pedal Blocks Evolution has a solvable winding network and three levels',()=>{
 const s=E.create('blocks',5);assert.ok(E.selectCell(s,E.BX+E.BS*3.5,E.BY+E.BS*2.5));assert.equal(s.cx,3);
 for(let level=1;level<=3;level++){s.grid=s.solution.map(r=>r.slice());s.cx=0;s.cy=0;s.grid[0][0]=1;assert.ok(E.act(s,'main'));assert.ok(E.connected(s).won);assert.ok(s.connected);ticks(s,26);if(level<3)assert.equal(s.level,level+1)}
 assert.equal(s.status,'win');
});
test('Pedal Beat Festival rewards precise notes and rejects off-beat inputs',()=>{
 const s=E.create('beat',5);assert.equal(E.act(s,'main'),false);
 for(const note of s.notes){s.t=note.t;s.lane=note.lane;assert.ok(E.act(s,'main'))}
 assert.equal(s.hits,40);assert.equal(s.bestCombo,40);s.t=s.notes.at(-1).t+.99;E.step(s,{},.05);assert.equal(s.status,'win');
});
test('Original three arcade games have three courses, repairs, priority deliveries, drafts and racing opponents',()=>{
 for(const id of ['express','bmx','ridge']){const lengths=[0,1,2].map(c=>A.create(id,6,c).length);assert.equal(new Set(lengths).size,3)}
 const e=A.create('express',7,2),urgent=e.objects.find(o=>o.urgent);e.d=urgent.d;e.x=urgent.x;assert.ok(A.action(e,'main'));assert.equal(e.urgent,1);assert.ok(e.score>=250);
 const repair=e.objects.find(o=>o.kind==='repair');e.d=repair.d-1;e.x=repair.x;e.health=1;A.step(e,{},.05);assert.equal(e.health,2);
 const b=A.create('bmx',8,1),pad=b.pads[0];b.d=pad.d-1;b.x=pad.x;b.speed=50;A.step(b,{},.05);assert.ok(b.boost>0);assert.ok(b.pads[0].done);
 const r=A.create('ridge',8,2),kit=r.objects.find(o=>o.kind==='repair');r.d=kit.d-1;r.x=kit.x;r.health=50;A.step(r,{},.05);assert.equal(r.health,80);assert.ok(r.rivals.every(v=>v.d>0));
});
function domFor(mode){const dir=path.join(__dirname,'../retro-world');const dom=new JSDOM(fs.readFileSync(path.join(dir,'index.html'),'utf8'),{url:'https://example.test/retro-world/'+(mode?'?game='+mode:''),runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window;const c=new Proxy({}, {get:(t,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});w.HTMLCanvasElement.prototype.getContext=()=>c;w.scrollTo=()=>{};let frame;w.requestAnimationFrame=fn=>{frame=fn;return 1};for(const f of ['engine.js','render.js','game.js'])w.eval(fs.readFileSync(path.join(dir,f),'utf8'));return {dom,w,d:w.document,frame:(time)=>frame(time)}}
test('Retro World lobby has all ten machines and saved paints',()=>{const {dom,d}=domFor();assert.equal(d.querySelectorAll('.machine').length,10);assert.equal(d.querySelector('#lobby').hidden,false);d.querySelector('.machine').click();assert.equal(d.querySelector('#name').textContent,'Bike Maze');d.querySelector('#backLobby').click();assert.equal(d.querySelector('#lobby').hidden,false);dom.window.close()});
test('All ten deep links render, start, pause, resume, switch and return to lobby',()=>{
 for(const mode of Object.keys(E.G)){const {dom,w,d,frame}=domFor(mode);assert.equal(d.querySelector('#name').textContent,E.G[mode].name);d.querySelector('#start').click();assert.equal(d.querySelector('#overlay').hidden,true);frame(1000);frame(1030);w.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));assert.equal(d.querySelector('#overTitle').textContent,'Partida pausada');d.querySelector('#start').click();assert.equal(d.querySelector('#overlay').hidden,true);w.dispatchEvent(new w.Event('blur'));assert.equal(d.querySelector('#overlay').hidden,false);d.querySelector('#backLobby').click();assert.equal(d.querySelectorAll('.machine').length,10);dom.window.close()}
});
