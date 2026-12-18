'use strict';
function course(level) {
  const gaps = [];
  let x = 660;
  const rings = [];
  for (let i=0;i<3+level;i++) {
    const width = 300 + 85*level + 55*i;
    const end = x+width;
    gaps.push({x,end,wind:x+width*.43});
    rings.push({x:x-170,y:310}, {x:x+width*.36,y:235}, {x:end-25,y:195});
    x=end+750;
  }
  return {gaps,rings,finish:x-170};
}
function ground(track,x) {
  for(const g of track.gaps) {
    if(x>g.x && x<g.end)return Infinity;
    if(x>=g.x-105 && x<=g.x)return 362-42*((x-g.x+105)/105)**2;
  }
  return 362;
}
function rider(x=0) {
  return {x,y:362,v:0,vy:0,air:false,open:false,angle:0,checkpoint:x};
}
function step(track,s,pedal,glide,dt) {
  const oldX=s.x;
  s.v=Math.max(0,Math.min(310,s.v+dt*(s.air?(glide?-16:-4):pedal?190:-110)));
  s.x+=s.v*dt;
  s.angle+=s.v*dt/16;
  const floor=ground(track,s.x);
  if(!s.air && floor===Infinity) {
    s.air=true;
    s.vy=-s.v*.58;
    s.checkpoint=oldX-370;
  }
  s.open=s.air && glide;
  if(s.air) {
    const lift=s.open && track.gaps.some(g=>Math.abs(g.wind-s.x)<75);
    if(s.open) s.vy+=(lift?-135:92)*dt;
    else s.vy+=530*dt;
    s.vy=Math.max(-190,Math.min(s.open?78:500,s.vy));
    s.y+=s.vy*dt;
    if(s.y<168){s.y=168;s.vy=Math.max(0,s.vy)}
    if(floor!==Infinity && s.y>=floor){
      if(s.y>floor+6)return 'lost';
      s.air=s.open=false;
      s.vy=0;
    }
    if(s.y>520 || (s.v===0 && floor===Infinity))return 'lost';
  }
  if(!s.air)s.y=floor;
  for(const r of track.rings)if(Math.hypot(s.x-r.x,s.y-28-r.y)<39)r.hit=true;
  return s.x>=track.finish && !s.air?'won':'run';
}
if(typeof module!=='undefined')module.exports={course,ground,rider,step};
