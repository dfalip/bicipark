/* Pedal Quest · Original articulated, shaded 2.5D arcade rider.
   Geometry is shared by the customizer and the game. No static character sprite. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PedalQuestRider=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const P={
 light:{light:'#ffe5c0',base:'#edaa72',dark:'#a95a43',blush:'#df795f'},
 dark:{light:'#d9a06d',base:'#a96940',dark:'#573225',blush:'#b56750'}
};
const H={brown:['#bc805d','#633a2c','#291c2c'],blond:['#fff2ad','#e3a745','#8c541e']};
const BLUE=['#77ccff','#337de4','#173978'],NAVY=['#64769a','#344667','#17233b'],GOLD=['#ffec92','#f5bd32','#be731b'],WHITE=['#fffdf3','#e5e9f1','#8490a6'],GLOVE=['#607797','#2d4669','#142339'];
const outline='#25314b';
const pt=(x,y)=>[x,y];
function pose(phase=0,mode='walk',motion={}){
 const riding=mode==='ride',moving=motion.moving!==false,air=!!motion.airborne,brake=!!motion.braking;
 const speed=clamp(Math.abs(motion.speed||0)/360,0,1),t=moving?phase:0;
 if(riding){
  const shift=air?2:brake?-7:motion.accelerating?3:0;
  const hip=pt(-15,-37+(air?2:0)),shoulder=pt(6+shift,-65+(air?5:0)),head=pt(15+shift,-81+(air?4:0));
  const legs=[0,Math.PI].map(a=>{let q=phase+a;const pedal=pt(3+9*Math.cos(q),9*Math.sin(q));return {pedal,ankle:pt(pedal[0]-3,pedal[1]-5),knee:pt(8+5*Math.cos(q),-19+5*Math.sin(q))}});
  return {riding,hip,shoulder,head,legs,arms:[{elbow:pt(17+shift*.2,-54),hand:pt(26,-47)},{elbow:pt(17+shift*.4,-50),hand:pt(30,-47)}],tilt:brake?-.12:air?.10:.08+speed*.04,bob:0,brake,air,moving};
 }
 const swing=moving?Math.sin(t):0,bob=moving?-Math.abs(Math.cos(t))*2:0;
 if(air){return {riding:false,hip:pt(0,-37),shoulder:pt(2,-65),head:pt(5,-86),legs:[{ankle:pt(6,-9),pedal:pt(9,-5),knee:pt(13,-23)},{ankle:pt(-11,-9),pedal:pt(-8,-5),knee:pt(-14,-22)}],arms:[{elbow:pt(-10,-52),hand:pt(-14,-45)},{elbow:pt(12,-54),hand:pt(19,-58)}],tilt:.05,bob:0,air:true,brake:false,moving};}
 const hip=pt(0,-37+bob),shoulder=pt(1,-65+bob),head=pt(4,-86+bob);
 const legs=[0,Math.PI].map(a=>{let q=t+a,v=moving?Math.sin(q):0,foot=pt(v*15,-Math.max(0,Math.cos(q))*7*(moving?1:0));return {ankle:pt(foot[0]-1,foot[1]-4),pedal:foot,knee:pt(v*9,-19+bob*.3)}});
 return {riding,hip,shoulder,head,legs,arms:[{elbow:pt(-7-swing*7,-51+bob),hand:pt(-5-swing*12,-37+bob)},{elbow:pt(8+swing*7,-51+bob),hand:pt(7+swing*12,-37+bob)}],tilt:moving?.045:0,bob,air:false,brake:false,moving};
}
function grad(c,x,y,rx,ry,colors){const g=c.createLinearGradient(x-rx*.65,y-ry,x+rx*.78,y+ry);g.addColorStop(0,colors[0]);g.addColorStop(.46,colors[1]);g.addColorStop(1,colors[2]);return g}
function ellipse(c,x,y,rx,ry,color,stroke=null,width=.8,rotation=0){c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);c.fillStyle=color;c.fill();if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
function orb(c,x,y,rx,ry,colors,stroke=outline,rotation=0){ellipse(c,x,y,rx,ry,grad(c,x,y,rx,ry,colors),stroke,.75,rotation)}
function line(c,a,b,color,width){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()}
function path(c,draw,fill,stroke=outline,w=.85){c.beginPath();draw(c);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.stroke()}}
function capsule(c,a,b,width,col,border=outline){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=l?-dy/l:1,ny=l?dx/l:0;
 const g=c.createLinearGradient(a[0]+nx*width/2,a[1]+ny*width/2,a[0]-nx*width/2,a[1]-ny*width/2);g.addColorStop(0,col[2]);g.addColorStop(.48,col[1]);g.addColorStop(1,col[0]);
 line(c,a,b,border,width+1.25);line(c,a,b,g,width);
}
function shoes(c,a,far=false,riding=false){
 const x=a[0],y=a[1];c.save();c.translate(x,y);
 const palette=far?['#487fb5','#23579a','#132c56']:BLUE;
 path(c,p=>{p.moveTo(-5,-5);p.quadraticCurveTo(-2,-6,2,-3);p.quadraticCurveTo(6,-2,10,0);p.quadraticCurveTo(12,2,10,4);p.lineTo(-6,4);p.quadraticCurveTo(-8,2,-5,-5)},grad(c,1,0,10,5,palette));
 path(c,p=>{p.moveTo(-6,2);p.lineTo(10,2);p.quadraticCurveTo(13,3,10,5);p.lineTo(-6,5);p.quadraticCurveTo(-8,4,-6,2)},far?'#a1aebf':'#eaf0f6',outline,.55);
 line(c,[-1,-3],[4,-1],'#fde27b',1.45);line(c,[1,-1],[6,0],'#fff4c4',.9);
 c.restore();
}
function leg(c,hip,l,skin,far,riding){
 const [a,k,b]=[hip,l.knee,l.ankle],col=far?['#4d6081','#25364e','#19263b']:NAVY;
 capsule(c,a,k,12,col);capsule(c,k,b,7.5,far?[skin.base,skin.dark,skin.dark]:[skin.light,skin.base,skin.dark]);
 const sock=[b[0]+(k[0]-b[0])*.25,b[1]+(k[1]-b[1])*.25];capsule(c,sock,b,7.8,far?['#bac7d9','#8796af','#4e6182']:WHITE);
 line(c,[sock[0]-2,sock[1]+1],[sock[0]+3,sock[1]+1],'#3276cd',1.4);
 shoes(c,b,far,riding);
}
function arm(c,shoulder,a,skin,far){
 const joint=[shoulder[0]+(far?-3:3),shoulder[1]+5],elbow=a.elbow,hand=a.hand;
 const c1=[joint[0]+(elbow[0]-joint[0])*.60,joint[1]+(elbow[1]-joint[1])*.60];
 capsule(c,joint,c1,10,far?['#5395c7','#275ea1','#21345b']:BLUE);
 capsule(c,c1,elbow,7.9,[skin.light,skin.base,skin.dark]);capsule(c,elbow,hand,6.6,[skin.light,skin.base,skin.dark]);
 orb(c,hand[0],hand[1],4.7,4.2,GLOVE);ellipse(c,hand[0]+1,hand[1]-1,1.8,1.3,'#9bbee5');
}
function backpack(c,hip,shoulder){
 const x=shoulder[0]-12,y=shoulder[1]+12;
 c.save();c.translate(x,y);c.rotate(-.15);
 path(c,p=>{p.moveTo(-3,-13);p.bezierCurveTo(-15,-13,-18,-3,-16,11);p.quadraticCurveTo(-13,15,-2,14);p.quadraticCurveTo(3,12,4,0);p.quadraticCurveTo(3,-10,-3,-13)},grad(c,-6,0,11,15,GOLD));
 path(c,p=>{p.moveTo(-15,0);p.quadraticCurveTo(-9,-5,-1,0);p.lineTo(-1,10);p.quadraticCurveTo(-8,15,-15,10)},grad(c,-8,5,7,9,['#ffe582','#eaa128','#a76120']));
 line(c,[-13,-10],[-5,-12],'#fff2bd',1.3);line(c,[-13,0],[-4,0],'#73502d',1.1);ellipse(c,-4,-1,1.3,1.4,'#fef4d4');c.restore();
}
function torso(c,p,profile){
 const {hip:h,shoulder:s}=p,wide=profile.gender==='male'?11:9.5;
 const x=(h[0]+s[0])/2,y=(h[1]+s[1])/2;
 path(c,a=>{a.moveTo(s[0]-wide,s[1]-3);a.quadraticCurveTo(s[0]+3,s[1]-7,s[0]+wide,s[1]);a.quadraticCurveTo(s[0]+wide+1,s[1]+9,h[0]+9,h[1]+3);a.quadraticCurveTo(h[0],h[1]+7,h[0]-10,h[1]+2);a.quadraticCurveTo(h[0]-12,h[1]-13,s[0]-wide,s[1]-3)},grad(c,x,y,15,20,BLUE));
 path(c,a=>{a.moveTo(s[0]-9,s[1]-5);a.quadraticCurveTo(s[0]-3,s[1]-13,s[0]+7,s[1]-5);a.lineTo(s[0]+1,s[1]+4);a.quadraticCurveTo(s[0]-5,s[1]+4,s[0]-9,s[1]-5)},grad(c,s[0],s[1],8,8,WHITE));
 line(c,[s[0]+6,s[1]+1],[h[0]+5,h[1]+1],'#d2e7ff',1.35);
 line(c,[s[0]-5,s[1]+2],[h[0]-4,h[1]+1],'#f4c643',3.3);
 line(c,[s[0]-4,s[1]+3],[h[0]-3,h[1]-1],'#fff0a1',.9);
 line(c,[h[0]-6,h[1]-2],[h[0]+5,h[1]],'#9bcaff',1.7);
 ellipse(c,s[0]+4,s[1]+10,2,2,'#f9d24a',null);
}
function hair(c,profile,x,y,helmet,phase,moving,tail=true){
 const hc=H[profile.color==='blond'?'blond':'brown'];
 const wave=moving?Math.sin(phase*.7)*2:0;
 if(profile.hair==='long'&&tail){
  path(c,p=>{p.moveTo(x-15,y-7);p.bezierCurveTo(x-25,y-12,x-30,y+1,x-28,y+12);p.bezierCurveTo(x-28+wave,y+23,x-20+wave,y+24,x-21+wave,y+32);p.bezierCurveTo(x-9,y+29,x-14,y+16,x-13,y+11);p.quadraticCurveTo(x-8,y+1,x-15,y-7)},grad(c,x-20,y+11,13,22,hc));
  line(c,[x-23,y+2],[x-24+wave,y+16],hc[0],1.2);
  orb(c,x-16,y-4,3.8,3.6,GOLD,outline);
 }
 if(!helmet){
  path(c,p=>{p.moveTo(x-15,y+4);p.quadraticCurveTo(x-22,y-11,x-13,y-17);p.quadraticCurveTo(x-19,y-22,x-6,y-19);p.quadraticCurveTo(x-3,y-28,x+5,y-20);p.quadraticCurveTo(x+13,y-25,x+16,y-17);p.quadraticCurveTo(x+22,y-16,x+18,y-6);p.quadraticCurveTo(x+14,y-11,x+10,y-7);p.quadraticCurveTo(x+5,y-2,x-1,y-7);p.quadraticCurveTo(x-5,y+0,x-10,y+3);p.lineTo(x-12,y+7)},grad(c,x,y-6,21,24,hc));
  line(c,[x-11,y-15],[x-4,y-18],hc[0],1.6);line(c,[x+3,y-19],[x+10,y-17],hc[0],1.4);line(c,[x-11,y-8],[x-8,y-11],hc[0],1.2);
 }
}
function head(c,p,profile,phase,helmet){
 const palette=P[profile.skin==='dark'?'dark':'light'],h=H[profile.color==='blond'?'blond':'brown'],[x,y]=p.head;
 const skin=[palette.light,palette.base,palette.dark];
 c.save();c.translate(x,y);c.rotate(p.tilt);c.translate(-x,-y);
 // Neck and ears, soft volumetric skin with a gently tapered jaw.
 capsule(c,[x-3,y+10],[p.shoulder[0]+1,p.shoulder[1]+1],8,skin);
 if(profile.hair==='long')hair(c,profile,x,y,true,phase,p.moving);
 orb(c,x-1,y,15.2,17.4,skin,null);
 path(c,a=>{a.moveTo(x-14,y-6);a.bezierCurveTo(x-16,y-20,x+9,y-22,x+15,y-8);a.quadraticCurveTo(x+17,y-5,x+16,y-1);a.quadraticCurveTo(x+20,y+3,x+16,y+5);a.quadraticCurveTo(x+16,y+14,x+7,y+16);a.quadraticCurveTo(x-4,y+18,x-12,y+9);a.quadraticCurveTo(x-16,y+3,x-14,y-6)},grad(c,x,y,16,19,skin),outline,.6);
 orb(c,x-11,y+4,4.4,5.3,skin,null);ellipse(c,x-11,y+4,1.7,2.4,palette.dark,null);
 // Face: visible brow, bright eye, expression and cheek lights.
 const eyeY=y-2+(p.brake?-1:0),eyeH=p.brake?2.45:3.85;
 ellipse(c,x+8,eyeY,4.6,eyeH,'#fffdf3','#5a3c39',.6);
 ellipse(c,x+10,eyeY+.2,2.35,Math.min(3,eyeH),profile.gender==='female'?'#537f9a':'#416fa4');
 ellipse(c,x+10.55,eyeY+.25,1.25,Math.min(2.35,eyeH),'#142537');
 ellipse(c,x+9.85,eyeY-1.05,.75,.9,'#fff');
 line(c,[x+3,y-8],[x+11,y-8+(p.brake?-1:1)],h[2],1.5);
 if(profile.gender==='female'){line(c,[x+11.5,eyeY-2],[x+13.5,eyeY-3],h[2],.85)}
 ellipse(c,x+9,y+5,3.5,1.9,palette.blush,null);
 c.beginPath();c.moveTo(x+7,y+9);c.quadraticCurveTo(x+11,y+12,x+15,y+8);c.strokeStyle=palette.dark;c.lineWidth=1.1;c.lineCap='round';c.stroke();
 if(!helmet)hair(c,profile,x,y,false,phase,p.moving,false);
 else{
  // Hair visible under the helmet for both hairstyles.
  path(c,a=>{a.moveTo(x-15,y-5);a.quadraticCurveTo(x-14,y-15,x+5,y-11);a.lineTo(x+12,y-8);a.quadraticCurveTo(x+4,y-9,x-2,y-4);a.lineTo(x-8,y+1);a.lineTo(x-13,y+1)},grad(c,x,y-5,15,7,h),null);
  path(c,a=>{a.moveTo(x-17,y-7);a.bezierCurveTo(x-20,y-25,x+4,y-30,x+16,y-18);a.quadraticCurveTo(x+21,y-14,x+20,y-8);a.lineTo(x+13,y-8);a.quadraticCurveTo(x+1,y-12,x-14,y-5)},grad(c,x,y-17,21,13,GOLD),outline,1);
  line(c,[x-11,y-17],[x-5,y-20],'#fff2bc',2.4);line(c,[x+1,y-22],[x+8,y-20],'#335d96',3.5);line(c,[x+10,y-17],[x+15,y-14],'#335d96',3);
  line(c,[x-13,y-6],[x-6,y+11],'#273649',1.6);line(c,[x-6,y+11],[x+4,y+14],'#273649',1.5);line(c,[x+4,y+14],[x+13,y-7],'#273649',1.3);
 }
 c.restore();
}
function draw(c,profile={},phase=0,mode='walk',dir=1,motion={}){
 const p=pose(phase,mode,motion),skin=P[profile.skin==='dark'?'dark':'light'];
 c.save();c.scale(dir<0?-1:1,1);
 // Depth order is essential: far leg and arm, pack, torso, near limbs, head.
 leg(c,p.hip,p.legs[1],skin,true,p.riding);
 arm(c,p.shoulder,p.arms[0],skin,true);
 backpack(c,p.hip,p.shoulder);torso(c,p,profile);
 leg(c,p.hip,p.legs[0],skin,false,p.riding);
 arm(c,p.shoulder,p.arms[1],skin,false);
 head(c,p,profile,phase,p.riding);
 c.restore();
 return p;
}
function trickPreview(seconds){
 const t=((seconds%4)+4)%4/4,airborne=t>.16&&t<.84;
 const progress=clamp((t-.16)/.68,0,1);
 return {airborne,offset:airborne?-36*Math.sin(Math.PI*progress):0,rotation:airborne?Math.PI*2*progress:0};
}
return {pose,draw,trickPreview};
});
