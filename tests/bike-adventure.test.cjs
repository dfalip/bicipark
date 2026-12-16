const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('../bike-adventure/engine.js');
const run=(s,input,seconds)=>{for(let i=0;i<Math.round(seconds*60);i++)E.tick(s,input,1/60)};
function riding(){let s=E.create({gender:'male',skin:'dark',hair:'long',color:'blond'});run(s,{right:true},1.1);assert.equal(E.interact(s),'bike');return s;}
test('all custom avatar choices are independent and malformed profile is safe',()=>{let p={gender:'male',skin:'dark',hair:'long',color:'blond'};assert.deepEqual(E.avatar(p),p);assert.deepEqual(E.avatar({gender:'unknown',hair:null}),E.DEFAULT);});
test('start on foot, reach bicycle, accelerate, brake, reverse and return',()=>{let s=E.create();assert.equal(E.interact(s),null);run(s,{right:true},1.1);assert.equal(E.interact(s),'bike');assert.equal(s.mode,'ride');run(s,{accel:true},1);assert(s.v>150);run(s,{brake:true},1);assert.equal(s.v,0);let x=s.x;run(s,{left:true},.6);assert(s.v<0&&s.x<x);run(s,{brake:true},1);run(s,{right:true},.6);assert(s.v>0);});
test('jump and completed rotation earns only upon straight landing; poor landing damages bike',()=>{let s=riding();s.v=230;assert(E.jump(s));assert(!E.jump(s));let start=s.score;run(s,{right:true},(2*Math.PI)/5.6);run(s,{},1);assert.equal(s.air,0);assert(s.tricks>=1);assert(s.score>=start+250);s.x=350;s.v=180;assert(E.jump(s));run(s,{right:true},.5);run(s,{},1);assert(s.integrity<100);});
test('garage cannot be operated outside its interaction range and repairs/bikes/upgrades respect money',()=>{let s=riding();assert.equal(E.service(s,'mtb'),false);s.x=E.ZONES[0].garage;s.v=100;assert.equal(E.interact(s),null);s.v=0;assert.equal(E.interact(s),'garage');s.integrity=80;s.coins=4;assert(E.service(s,'repair'));assert.equal(s.coins,4);assert.equal(s.integrity,100);assert(!E.service(s,'bmx'));s.coins=120;assert(E.service(s,'bmx'));assert.equal(s.bike,'bmx');assert.equal(s.coins,75);assert(E.service(s,'upgrade'));assert.equal(s.upgrade,1);const before=s.coins;assert(E.service(s,'street'));assert(E.service(s,'bmx'));assert.equal(s.coins,before);});
test('coins are not re-earned on replay and successive destinations unlock only on finish',()=>{let s=riding();assert(!E.travel(s,1));let coin=E.coinsFor(0)[0];s.x=coin.x;s.v=0;run(s,{},.01);assert(s.collected.has(coin.id));let n=s.coins;s.x=coin.x;run(s,{},.01);assert.equal(s.coins,n);s.x=E.ZONES[0].goal;run(s,{},.05);assert(s.finished);assert.equal(s.unlocked,1);assert(E.travel(s,1));assert(!E.travel(s,2));s.x=260;E.interact(s);s.x=E.ZONES[1].goal;run(s,{},.05);assert.equal(s.unlocked,2);assert(E.travel(s,2));});
test('progress snapshot restores purchases, integrity, tokens and avatar but restarts at safe checkpoint',()=>{let s=riding();s.coins=100;s.integrity=43;s.owned.push('bmx');s.bike='bmx';let restored=E.create(s.profile,JSON.parse(JSON.stringify(E.snapshot(s))));assert.equal(restored.integrity,43);assert.equal(restored.coins,100);assert.equal(restored.bike,'bmx');assert.deepEqual(restored.profile,s.profile);assert.equal(restored.mode,'walk');});
test('all assets, catalog entry and keyboard/touch controls are present',()=>{const r=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');for(const file of ['index.html','game.js','engine.js','style.css','cover.svg'])assert(r('bike-adventure/'+file).length>0);assert.match(r('index.html'),/href="\.\/bike-adventure\/"/);assert.match(r('explora/data/modules.js'),/id: "bike-adventure"/);assert.match(r('bike-adventure/game.js'),/pointercancel/);assert.match(r('bike-adventure/game.js'),/visibilitychange/);});

test('walk both directions freely, and reverse immediately without using the brake key',()=>{let s=E.create();run(s,{right:true},3);assert(s.x>330);let x=s.x;run(s,{left:true},1);assert(s.x<x);s=riding();s.x=350;s.v=180;run(s,{left:true},.8);assert(s.v<0);x=s.x;run(s,{left:true,accel:true},.4);assert(s.x<x);run(s,{right:true},1.2);assert(s.v>0);});
test('roadside assistance at rest or moving allows a free full repair, without unlocking workshop purchases',()=>{let s=E.create();assert(!E.openRepair(s));s=riding();s.x=425;s.integrity=0;s.coins=0;s.v=150;assert(E.openRepair(s));assert(s.roadside);assert.equal(s.v,0);assert(!E.service(s,'street'));assert(!E.service(s,'upgrade'));assert(E.service(s,'repair'));assert.equal(s.integrity,100);assert.equal(s.coins,0);s.garageOpen=false;s.air=10;assert(!E.openRepair(s));s.air=0;s.x=E.ZONES[0].garage;assert(E.openRepair(s));assert(!s.roadside);});

test('four independent directions on foot and riding, with bounded depth and movement distance',()=>{
 const s=E.create(),x=s.x;run(s,{up:true},.3);assert(s.depth<0);assert.equal(x,s.x);assert(s.distance>0);run(s,{down:true},2);assert.equal(s.depth,E.DEPTH.max);run(s,{up:true},2);assert.equal(s.depth,E.DEPTH.min);assert.equal(s.air,0);
 const b=riding();run(b,{up:true},.3);assert(b.depth<0);assert(Math.abs(b.x-x-159.5)<1e-6);run(b,{down:true},1);assert(b.depth>0);let before=b.x;run(b,{right:true,up:true},.4);assert(b.x>before);assert(b.depth<E.DEPTH.max);
});
test('jump starts from the ground even while stopped, on foot or bike; repeated jump in air is rejected',()=>{
 for(const s of [E.create(),riding()]){assert.equal(E.speedOf(s),0);assert(E.jump(s));assert(s.air>0);assert(!E.jump(s));run(s,{},2);assert.equal(s.air,0);assert(E.jump(s));}
 const s=riding();run(s,{jump:true},1/60);assert(s.air>0);assert(s.vy>0);
});
test('keyboard arrow controls and optional ArrowUp jump have independent bindings',()=>{
 const keys=new Set(['ArrowUp','ArrowLeft','Shift']);
 assert(E.controls(keys).up);assert(E.controls(keys).left);assert(E.controls(keys).accel);assert(!E.jumpKey('ArrowUp'));
 assert(E.jumpKey('ArrowUp',true));assert(!E.controls(keys,()=>false,false,true).up);
 assert(E.controls(new Set(['w']),()=>false,false,true).up);assert(E.jumpKey(' '));assert(E.jumpKey('j'));assert(E.controls(new Set(['x'])).brake);assert(E.controls(new Set(['ArrowDown'])).down);
});
test('depth controls pickup and obstacle collision; coins on another lane cannot be collected from centre',()=>{
 const s=E.create();s.x=260;s.depth=-75;assert.equal(E.interact(s),null);s.depth=0;assert.equal(E.interact(s),'bike');
 const c=E.coinsFor(0).find(c=>c.depth!==0);s.x=c.x;s.depth=0;run(s,{},.01);assert(!s.collected.has(c.id));s.depth=c.depth;run(s,{},.01);assert(s.collected.has(c.id));
 s.x=E.ZONES[0].hazards[0]-4;s.v=180;s.depth=-65;run(s,{accel:true},.08);assert.equal(s.integrity,100);assert(!s.hit.has(E.ZONES[0].hazards[0]));
});
test('delivery requires the pickup and destination lanes, awards once, persists, and free-roam never re-awards goal',()=>{
 const s=riding(),d=E.deliveryFor(0);s.x=d.drop.x;s.depth=d.drop.depth;assert.equal(E.interact(s),null);
 s.x=d.pickup.x;s.depth=0;assert.equal(E.interact(s),null);s.depth=d.pickup.depth;assert.equal(E.interact(s),'delivery-pickup');assert(s.carrying);
 const saved=E.create(s.profile,E.snapshot(s));assert(saved.carrying);
 s.x=d.drop.x;s.depth=d.drop.depth;const n=s.coins;assert.equal(E.interact(s),'delivery-drop');assert.equal(s.coins,n+25);assert.equal(E.interact(s),null);assert(E.create(s.profile,E.snapshot(s)).delivered.includes(0));
 s.x=E.ZONES[0].goal;run(s,{},.02);assert(s.finished);const earned=s.coins;assert(E.freeRoam(s));run(s,{},.2);assert(!s.finished);assert.equal(s.coins,earned);
});

test('safehouse requires proximity and stops time while inside; sleep restores energy until next morning',()=>{
 const s=E.create(),home=E.homeFor(0);assert.equal(E.interact(s),null);
 assert(!E.homeAction(s,'sleep'));run(s,{up:true},.5);assert.equal(E.interact(s),'home');
 assert(s.homeOpen);const time=s.minutes;run(s,{right:true,jump:true},3);assert.equal(s.minutes,time);assert.equal(s.air,0);
 s.energy=7;assert(E.homeAction(s,'sleep'));assert.equal(E.timeOf(s).label,'07:00');assert.equal(E.timeOf(s).day,2);assert.equal(s.energy,100);assert.equal(s.nights,1);
 assert(s.checkpoint);const resumed=E.create(s.profile,E.snapshot(s));assert.equal(resumed.x,home.x);assert.equal(resumed.depth,home.depth);assert.equal(resumed.nights,1);assert(!resumed.homeOpen);
});
test('park, walk, remount only nearby; entering the house parks the bicycle in its rack and save preserves it',()=>{
 const s=riding();s.x=430;s.depth=72;assert(E.park(s));assert.equal(s.mode,'walk');assert.deepEqual(s.parked,{x:430,depth:72});
 run(s,{left:true},1);assert(!E.toggleBike(s));s.x=430;assert(E.toggleBike(s));assert.equal(s.mode,'ride');
 const home=E.homeFor(0);s.x=home.x;s.depth=home.depth;s.v=180;assert.equal(E.interact(s),null);s.v=0;
 assert.equal(E.interact(s),'home');assert.equal(s.mode,'walk');assert(E.homeAction(s,'save'));assert.equal(s.parked.x,home.x+90);
 s.homeOpen=false;s.x=s.parked.x;s.depth=s.parked.depth;assert.equal(E.interact(s),'bike');s.x=900;
 const resumed=E.create(s.profile,E.snapshot(s));assert.equal(resumed.x,home.x);assert.equal(resumed.parked.x,home.x+90);
});
test('day/night and energy progress while exploring, daily challenge rewards only once per day and survives reload',()=>{
 const s=riding();s.minutes=20*60;assert(E.darkness(s)>0);s.minutes=22*60;assert(E.timeOf(s).night);assert(E.darkness(s)>.6);
 s.minutes=480;s.dailyDay=1;s.x=300;s.depth=-70;const start=s.energy;run(s,{right:true},2.8);assert(s.energy<start);assert.equal(s.rewardDay,1);
 const score=s.score,coins=s.coins;run(s,{left:true},3);assert.equal(s.rewardDay,1);assert(s.dailyDistance<=600);
 const before=s.coins;run(s,{left:true},0.01);assert.equal(s.coins,before);
 const resumed=E.create(s.profile,E.snapshot(s));assert.equal(resumed.rewardDay,1);assert.equal(resumed.minutes,s.minutes);assert.equal(resumed.energy,s.energy);
 s.minutes=1439.95;s.v=0;s.sideV=0;run(s,{},.05);assert.equal(E.timeOf(s).day,2);assert.equal(s.dailyDay,2);assert.equal(s.dailyDistance,0);assert(s.coins>=coins&&s.score>=score);
});
