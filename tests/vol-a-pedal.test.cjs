const test = require('node:test');
const assert = require('node:assert/strict');
const {course,rider,step} = require('../vol-a-pedal/engine.js');

function simulate(track,s,wing) {
  for(let i=0;i<12000;i++){
    const glide=wing && track.gaps.some(g=>s.x>=g.x-10 && s.x<g.end);
    const result=step(track,s,true,glide,1/120);
    if(result!=='run')return result;
  }
}
for(const level of [0,1,2]){
  test('stage '+(level+1)+' requires flight and can be completed from checkpoint',()=>{
    const track=course(level),s=rider();
    assert.equal(simulate(track,s,false),'lost');
    assert.ok(s.checkpoint>0);
    const retry=rider(s.checkpoint);
    assert.equal(simulate(track,retry,true),'won');
    assert.equal(retry.air,false);
    assert.ok(track.rings.some(r=>r.hit && r.y<300));
    assert.equal(simulate(course(level),rider(),true),'won');
  });
}
