const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const R=require('../bike-adventure/rider-arcade.js');
const E=require('../bike-adventure/engine.js');
const same=(a,b)=>Math.abs(a-b)<1e-8;
function recordingCanvas(){
 const calls=[];
 const gradient=()=>({addColorStop:(...args)=>calls.push(['stop',...args])});
 const ctx=new Proxy({},{
 get(_,p){if(p==='createLinearGradient'||p==='createRadialGradient')return (...args)=>{calls.push([p,...args]);return gradient()};
 return (...args)=>{calls.push([p,...args]);for(const arg of args)if(typeof arg==='number')assert(Number.isFinite(arg));};},
 set(_,p,v){calls.push([p,typeof v==='object'?'gradient':v]);return true;}
 });
 return {ctx,calls};
}
test('every one of 16 rider profiles has a distinct rendering on foot and on bicycle',()=>{
 const walk=new Set(),ride=new Set();
 for(const gender of ['male','female'])for(const skin of ['light','dark'])for(const hair of ['long','short'])for(const color of ['brown','blond']){
  const profile=E.avatar({gender,skin,hair,color});
  for(const [mode,results] of [['walk',walk],['ride',ride]]){const {ctx,calls}=recordingCanvas();R.draw(ctx,profile,1.3,mode,1,{moving:true,speed:120});results.add(JSON.stringify(calls));assert(calls.some(c=>c[0]==='bezierCurveTo'));assert(calls.some(c=>c[0]==='createLinearGradient'));}
 }
 assert.equal(walk.size,16);assert.equal(ride.size,16);
});
test('pedal positions match the bicycle crank throughout a cycle; legs oppose and move',()=>{
 for(let i=0;i<36;i++){const t=i*Math.PI/18,p=R.pose(t,'ride',{speed:200});assert(same(p.legs[0].pedal[0],3+9*Math.cos(t)));assert(same(p.legs[0].pedal[1],9*Math.sin(t)));assert(same(p.legs[0].pedal[0]+p.legs[1].pedal[0],6));assert(same(p.legs[0].pedal[1]+p.legs[1].pedal[1],0));}
 assert.notDeepEqual(R.pose(0,'ride').legs,R.pose(1.7,'ride').legs);
});
test('walking, idle, acceleration, braking and airborne poses are distinct and reversible',()=>{
 assert.notDeepEqual(R.pose(.8,'walk').legs,R.pose(2.2,'walk').legs);assert(R.pose(0,'walk',{airborne:true}).air);
 assert.deepEqual(R.pose(.8,'walk',{moving:false}),R.pose(2.2,'walk',{moving:false}));
 const normal=R.pose(1,'ride'),brake=R.pose(1,'ride',{braking:true}),air=R.pose(1,'ride',{airborne:true}),accel=R.pose(1,'ride',{accelerating:true});
 assert(brake.head[0]<normal.head[0]);assert(accel.head[0]>normal.head[0]);assert(air.shoulder[1]>normal.shoulder[1]);
 const {ctx,calls}=recordingCanvas();R.draw(ctx,E.DEFAULT,1,'ride',-1,{airborne:true});assert(calls.some(c=>c[0]==='scale'&&c[1]===-1));
});
test('renderer and preview modes are loaded from the game and cached offline',()=>{
 const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
 const html=read('bike-adventure/index.html'),js=read('bike-adventure/game.js'),sw=read('sw.js');
 assert(html.indexOf('rider-arcade.js?v=5')<html.indexOf('game.js?v=5'));
 for(const mode of ['walk','ride','trick'])assert(html.includes('data-preview-mode="'+mode+'"'));
 assert.match(js,/R\.draw\(ctx,s\.profile/);assert.match(js,/airborne:s\.air>0/);assert.match(js,/braking:input\.brake/);assert.match(sw,/rider-arcade\.js\?v=5/);
});

test('acrobatic preview completes a full rotation between takeoff and landing',()=>{
 const start=R.trickPreview(0),mid=R.trickPreview(2),nearEnd=R.trickPreview(3.35),end=R.trickPreview(3.6);
 assert(!start.airborne);assert(mid.airborne);assert(same(mid.rotation,Math.PI));assert(mid.offset<0);
 assert(nearEnd.rotation>6);assert(!end.airborne);assert.equal(end.rotation,0);
});
