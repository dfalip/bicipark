const test=require('node:test'),assert=require('node:assert/strict'),E=require('../bike-battle/engine.js');
test('movement budget and shot lock',()=>{const s=E.create();E.move(s,1000);assert.equal(s.riders[0].x,165);assert.equal(s.move,0);assert.equal(E.fire(s,45,75),true);E.move(s,-10);assert.equal(s.riders[0].x,165);assert.equal(E.fire(s,45,75),false);});
test('turn changes and AI can hit across terrain',()=>{const s=E.create();E.fire(s,10,10);for(let i=0;i<1200&&s.shot;i++)E.tick(s,1/60);assert.equal(s.turn,1);assert.equal(s.move,65);const a=E.aim(s);E.fire(s,a.angle,a.power);for(let i=0;i<1200&&s.shot;i++)E.tick(s,1/60);assert.equal(s.turn,0);assert.ok(s.riders[0].hp<100);});
test('invalid numbers do not corrupt state',()=>{const s=E.create();E.move(s,NaN);assert.equal(s.riders[0].x,100);assert.equal(E.fire(s,NaN,80),false);});
test('AI probes do not mutate the live duel and predict actual damage',()=>{for(const [x,y] of [[30,770],[165,625],[390,410],[100,690]]){const s=E.create();s.turn=1;s.riders[0].x=x;s.riders[1].x=y;const before=JSON.stringify(s),a=E.aim(s);assert.equal(JSON.stringify(s),before);assert.ok(a.damage>=0);E.fire(s,a.angle,a.power);for(let i=0;i<1200&&s.shot;i++)E.tick(s,1/60);assert.equal(100-s.riders[0].hp,a.damage);}});

test('a winning hit freezes turns, movement and further shots',()=>{const s=E.create();s.riders[1].hp=1;s.riders[1].x=165;s.riders[0].x=100;let found=false;for(let angle=10;angle<=85&&!found;angle+=5)for(let power=10;power<=100&&!found;power+=5){const p=E.create();p.riders[0].x=100;p.riders[1].x=165;p.riders[1].hp=1;E.fire(p,angle,power);for(let i=0;i<1200&&p.shot;i++)E.tick(p,1/60);if(p.winner===0){assert.equal(p.riders[1].hp,0);const snapshot=JSON.stringify(p);E.move(p,25);assert.equal(E.fire(p,45,60),false);E.tick(p,1);assert.equal(JSON.stringify(p),snapshot);found=true;}}assert.ok(found,'at least one legitimate projectile must reach the opponent');});

test('AI movement reacts to separation without violating turn or budget',()=>{const s=E.create();assert.equal(E.aiMove(s),0);s.turn=1;s.riders[1].x=600;s.riders[0].x=100;assert.equal(E.aiMove(s),-20);E.move(s,E.aiMove(s));assert.equal(s.riders[1].x,580);s.riders[1].x=250;assert.equal(E.aiMove(s),20);s.riders[1].x=400;assert.equal(E.aiMove(s),0);s.move=7;s.riders[1].x=700;assert.equal(E.aiMove(s),-7);s.shot={};assert.equal(E.aiMove(s),0);s.shot=null;s.winner=0;assert.equal(E.aiMove(s),0);});


test('impact feedback records actual terrain contact and resets on next shot',()=>{const s=E.create();E.fire(s,10,10);for(let i=0;i<1200&&s.shot;i++)E.tick(s,1/60);assert.ok(s.impact);assert.ok(Number.isFinite(s.impact.x)&&Number.isFinite(s.impact.y));assert.ok(s.impact.damage>=0);E.fire(s,10,10);assert.equal(s.impact,null);});
test('the cached preview source predicts exact physical impact without mutating a duel',()=>{
 const s=E.create(),before=JSON.stringify(s),p=E.predict(s,45,75);assert(p.points.length>0);assert.equal(JSON.stringify(s),before);
 E.fire(s,45,75);for(let i=0;i<300&&s.shot;i++)E.tick(s,.035);
 assert.deepEqual(p.impact,s.impact);
});
