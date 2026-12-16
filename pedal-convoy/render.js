(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.ConvoyRender=v})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const themes={
park:{sky:['#75bde6','#e8f4d0'],far:'#98bfa4',near:'#5c9e8e',ground:'#648d5b',soil:'#304b45',light:'#fff2b5',road:'#51676a'},
city:{sky:['#8fbad7','#e8d5bb'],far:'#9aaebe',near:'#738b9b',ground:'#8eaaa0',soil:'#414e59',light:'#fff1bc',road:'#565d6b'},
river:{sky:['#559dd1','#d9ece3'],far:'#a1bcc2',near:'#6c9e9c',ground:'#76a18e',soil:'#38566b',light:'#fff9bf',road:'#546d7c'},
forest:{sky:['#74b7bf','#e3e9b3'],far:'#98b690',near:'#598679',ground:'#669168',soil:'#354d46',light:'#fef1bc',road:'#516b61'},
coast:{sky:['#65b4df','#e3f2ea'],far:'#83b8c2',near:'#65adb8',ground:'#c6b283',soil:'#7a6b60',light:'#fff1ad',road:'#637d87'},
night:{sky:['#1b2b51','#526690'],far:'#3b5174',near:'#314363',ground:'#4e6574',soil:'#263249',light:'#f6c2a8',road:'#354b63'}};
const jerseys=['#ffce67','#64d8d1','#f89982','#a9b5ff','#e1e9b3','#fae2cf'],skins=['#deb38b','#a66c49','#f0c49c','#8c583f'];
function make(ctx,E){const {W,H}=E;
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function round(x,y,w,h,r,c,stroke,lw=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function line(a,c,w=2,dash=[]){ctx.beginPath();a.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
function poly(a,c,stroke,w=1){ctx.beginPath();a.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function circle(x,y,r,c,stroke,w=1){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(c){ctx.fillStyle=c;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function ellipse(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function gradient(x,y,x2,y2,stops){const g=ctx.createLinearGradient(x,y,x2,y2);stops.forEach(([p,c])=>g.addColorStop(p,c));return g}
function text(t,x,y,size,c='#fff',align='center',weight=700){ctx.font=weight+' '+size+'px system-ui,sans-serif';ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=c;ctx.fillText(t,x,y)}
function pine(x,y,k,c){ctx.save();ctx.translate(x,y);ctx.scale(k,k);rect(-3,-48,6,48,'#626b51');poly([[0,-100],[-27,-48],[-15,-48],[-33,-18],[33,-18],[15,-48],[27,-48]],c);ctx.restore()}
function leafy(x,y,k,c){ctx.save();ctx.translate(x,y);ctx.scale(k,k);rect(-4,-55,8,55,'#656654');line([[0,-24],[-15,-45]],'#656654',4);circle(-15,-54,20,c);circle(10,-63,26,c);circle(22,-45,15,c);circle(-1,-39,23,c);ctx.restore()}
function backdrop(l,time){const t=themes[l.theme];rect(0,0,W,H,gradient(0,0,0,H,[[0,t.sky[0]],[.68,t.sky[1]],[1,t.ground]]));circle(827,66,34,t.light);circle(827,66,44,t.light+'28');for(let i=0;i<5;i++){const x=((120+i*230+time*3)%1200)-60,y=49+i%3*32;ellipse(x,y,42,10,'#ffffff8c');ellipse(x-19,y+3,28,8,'#ffffff70');ellipse(x+12,y-8,20,11,'#ffffff80')}
 if(['city','night'].includes(l.theme)){for(let i=0;i<18;i++){const x=i*63-12,hh=56+(i*73)%138;rect(x,236-hh,52,hh,t.far);rect(x+5,236-hh+4,42,4,'#c7e0e225');for(let y=246-hh;y<229;y+=15)for(let k=0;k<3;k++)rect(x+7+k*15,y,6,8,l.theme==='night'?((i+k+y)%3?'#8fc7c05b':'#f6ce86'):'#e9ead570');if(i%3===0)line([[x+25,234-hh],[x+25,214-hh]],t.far,3)}rect(0,234,W,9,t.near)}
 else{poly([[0,189],[97,146],[190,196],[304,119],[424,181],[568,104],[687,180],[807,135],[951,182],[1040,144],[1040,303],[0,303]],t.far);poly([[0,245],[140,213],[286,249],[425,200],[596,245],[746,211],[895,240],[1040,204],[1040,343],[0,343]],t.near)}
 if(l.theme==='river'||l.theme==='coast'){rect(0,250,W,110,gradient(0,250,0,360,[[0,'#86c7d4'],[1,'#64a4b9']]));for(let i=0;i<40;i++){const x=(i*67+time*18)%W,y=255+i%7*13;line([[x,y],[x+23,y]],'#d5faff65',1.3)}}
 else rect(0,255,W,96,t.near);
 for(let i=0;i<16;i++){const x=18+i*68,y=310+i%3*7;const c=i%2?t.near:t.far;if(l.theme==='forest')pine(x,y,.76+i%3*.13,c);else if(l.theme==='coast'){line([[x,y],[x+7,y-56]],'#917d66',5);for(let n=0;n<5;n++)line([[x+7,y-56],[x+7+Math.cos(n*1.25)*24,y-56+Math.sin(n*1.25)*13]],'#558d77',5)}else if(i%2===0)leafy(x,y,.75,c);}
 rect(0,351,W,199,t.ground);poly([[0,439],[1040,439],[1040,550],[0,550]],gradient(0,439,0,550,[[0,t.soil],[1,'#203c3e']]));for(let n=0;n<90;n++){const x=(n*133)%W,y=451+(n*27)%96;line([[x,y],[x+5+n%8,y-1]],'#9ac4b124',1)}
 for(let i=0;i<16;i++)line([[i*70+12,425],[i*70+18,419],[i*70+22,424]],'#b2d8a25c',1);
}
function lowY(l,p){return E.pathY(l,p.x,p.lane,p.branch)}
function gapSize(type){return type==='long'?64:type==='short'?36:0}
function land(l,x1,x2,lane,branch,t,active){const pts=[];for(let x=x1;x<x2;x+=4)pts.push([x,E.pathY(l,x,lane,branch)]);pts.push([x2,E.pathY(l,x2,lane,branch)]);const ground=pts.map(([x,y])=>[x,y+16]).reverse();poly([...pts,...ground],lane?'#4b696d':'#3e5b57');line(pts,active?t.road:'#667c81',14);line(pts,active?'#e4f0e2aa':'#bcc6b9aa',2,[9,12]);}
function lane(l,s,lane,branch,x1,x2,t){const hazards=l.hazards.filter(p=>p.lane===lane&&(lane===0||p.branch===branch)&&['short','long'].includes(p.type)).sort((a,b)=>a.x-b.x);let x=x1;for(const p of hazards){const size=gapSize(p.type);if(x<p.x-size/2)land(l,x,p.x-size/2,lane,branch,t,lane===0||E.forkActive(s,branch));x=p.x+size/2;}if(x<x2)land(l,x,x2,lane,branch,t,lane===0||E.forkActive(s,branch));}
function scenery(l,s){const t=themes[l.theme];for(const f of l.forks){for(let x=f.x+85;x<f.end-50;x+=85){const y=E.pathY(l,x,1,f.id);rect(x-5,y+7,10,389-y-6,'#4260639a');line([[x-17,y+14],[x+17,y+14]],'#d3e2d38a',3);}}
 lane(l,s,0,null,0,W,t);for(const f of l.forks)lane(l,s,1,f.id,f.x,f.end,t);
 // parking and starting station
 round(14,330,92,55,7,'#162e3e','#c3ebdc',2);rect(21,341,78,43,'#294c61');text('SORTIDA',60,346,10,'#edf6d8');for(let k=0;k<3;k++)circle(32+k*23,366,7,null,'#8dc6c7',2);
 round(934,327,93,57,9,'#254a51','#a4eac4',2);rect(941,351,79,33,'#385d5b');round(952,300,55,36,6,'#1c6384','#def7e7',2);text('P',979,319,25,'#efffef');for(let k=0;k<3;k++){line([[946+k*23,377],[946+k*23,357]],'#a8d6ca',2);circle(950+k*23,375,5,null,'#a8d6ca',1.5)}text('BICIPARK',980,398,11,'#e3f2e7')
}
function hazard(l,s,p,time,selected,hover){const x=p.x,y=lowY(l,p),tool=s.placements[p.id],kind=p.type,info=E.HAZARDS[kind],color=tool?E.TOOLS[tool].color:info.color,active=E.plannedActive(s,p);ctx.save();if(!active&&!tool)ctx.globalAlpha=.62;
 if(kind==='short'||kind==='long'){const size=gapSize(kind);rect(x-size/2,y+7,size,31,'#326584');for(let k=0;k<3;k++)line([[x-size/2+4,y+12+k*7],[x+size/2-4,y+12+k*7]],'#a5d6e794',1.4);if(tool==='bridge'){round(x-size/2-5,y-7,size+10,14,2,'#acbac4','#d8e8ed',2);for(let n=x-size/2;n<x+size/2;n+=8)line([[n,y-5],[n,y+6]],'#5a7883',1.5)}}
 if(kind==='block'){for(let i=-1;i<2;i++){poly([[x+i*16-7,y],[x+i*16,y-20],[x+i*16+7,y]],'#e9996d');line([[x+i*16-5,y-5],[x+i*16+5,y-5]],'#fff0d5',3)}}
 if(tool==='ramp'){const bx=x-33;poly([[bx,y],[bx+43,y-26],[bx+43,y],[bx,y]],'#ffcc85','#fff1c8',2);line([[bx+4,y-2],[bx+42,y-23]],'#9e6849',3);poly([[x+20,y],[x+37,y-15],[x+54,y]],'#d9a770','#fae6b6',1)}
 if(kind==='traffic'){rect(x-19,y-22,38,47,'#586674');for(let n=-13;n<20;n+=9)rect(x+n,y-5,4,10,'#d7e8e8');const carY=y+13+(Math.sin(time*1.5)*.5+.5)*22;round(x-12,carY,28,12,4,'#c96966','#e4c9b0');rect(x-6,carY+1,13,5,'#8daebb');rect(x+20,y-52,4,52,'#284856');round(x+13,y-58,18,29,4,'#172a39','#aac8c4');circle(x+22,y-49,4,tool==='signal'?'#514850':'#ff8290');circle(x+22,y-37,4,tool==='signal'?'#81eca6':'#44594b')}
 if(kind==='gravel'){for(let n=0;n<8;n++){const xx=x-23+(n*9)%47;circle(xx,y-1+(n%3-1)*3,2+n%3,'#c5c6a9','#697666',1)}if(tool==='repair'){round(x-19,y-28,38,24,4,'#96dda7','#e6ffcb',2);text('✚',x,y-16,16,'#245046')}if(tool==='bridge'){round(x-26,y-6,52,10,2,'#adbdcb','#e3f0e9');for(let i=-20;i<=24;i+=8)line([[x+i,y-4],[x+i,y+2]],'#618496',1)}}
 if(kind==='junction'){line([[x,y-5],[x,y-36]],'#b8b6a2',3);round(x-22,y-50,44,21,5,tool?'#967ee8':'#556878','#ecdcff',1.5);if(tool){line([[x-8,y-35],[x+8,y-45],[x+8,y-36]],'#fff',2);line([[x-1,y-45],[x+8,y-45]],'#fff',2)}else{line([[x-9,y-40],[x+9,y-40],[x+4,y-45]],'#fff',2);line([[x+9,y-40],[x+4,y-35]],'#fff',2)}}
 // distinct marker above the hazard, fixed hotspot
 const my=y-73;line([[x,my+18],[x,y-15]],color+'bb',1.5,[3,4]);const valid=selected&&info.tools.includes(selected)&&!s.locked[p.id]&&s.inventory[selected]>0;
 if(valid||hover){circle(x,my,23,null,hover?'#fff':E.TOOLS[selected].color,2.4);circle(x,my,27,null,'#ffffff42',1)}
 circle(x,my,18,'#152c40',color,2.5);if(kind==='junction'&&!tool){line([[x-8,my+7],[x+8,my-8],[x+8,my+3]],color,2.4);line([[x-3,my-8],[x+8,my-8]],color,2.4)}else text(tool?'✓':info.icon,x,my,20,color);const title=tool?E.TOOLS[tool].name:info.name;const labelW=Math.min(120,title.length*6.3+13);round(x-labelW/2,my-36,labelW,16,5,'#152b3cdd');text(title,x,my-28,10,tool?'#daf4ec':'#f7f2ce');
 ctx.restore()
}
function cyclist(r,l,time,staticPose=false){if(r.stage!=='ride'&&r.fade>1.3)return;const x=r.x,base=E.pathY(l,x,r.lane,r.branch),jump=r.jump>0?Math.sin(r.jump/.66*Math.PI)*29:0,shirt=jerseys[r.id%jerseys.length],skin=skins[r.id%skins.length];ctx.save();ctx.translate(x,base-10-jump);const scale=.93;ctx.scale(scale,scale);if(r.stage==='saved'){ctx.globalAlpha=Math.max(0,1-r.fade*.7);ctx.translate(0,-r.fade*9)}if(r.stage==='stranded'){ctx.globalAlpha=Math.max(0,1-r.fade*.55);ctx.translate(0,10+r.fade*8);ctx.rotate(-.16)}
 ellipse(0,8+jump,23,4,'#122c3658');for(const xx of [-15,15]){circle(xx,0,9,'#1d3344','#c9e0e0',1.8);for(let k=0;k<6;k++){let a=k*Math.PI/3+r.pedal;line([[xx,0],[xx+7.5*Math.cos(a),7.5*Math.sin(a)]],'#b3c8c9',.65)}}
 const frame=shirt;line([[-15,0],[-6,-15],[3,0],[-15,0],[-6,-15],[10,-14],[15,0],[3,0],[10,-14],[10,-21]],'#122941',3.5);line([[-15,0],[-6,-15],[3,0],[-15,0],[-6,-15],[10,-14],[15,0],[3,0],[10,-14],[10,-21]],frame,1.9);line([[-12,-17],[-2,-17]],'#152b39',3);line([[10,-21],[16,-21]],'#c9dce6',3);
 const pedal=r.stage==='ride'?r.pedal:0,knee1=[-3+7*Math.cos(pedal),-8+4*Math.sin(pedal)],foot1=[3+5*Math.cos(pedal),1+5*Math.sin(pedal)],knee2=[-3-7*Math.cos(pedal),-8-4*Math.sin(pedal)],foot2=[3-5*Math.cos(pedal),1-5*Math.sin(pedal)];line([[-6,-22],knee2,foot2],'#35556a',4);line([[-6,-22],knee1,foot1],'#20384b',4.4);line([[foot1[0]-1,foot1[1]],[foot1[0]+4,foot1[1]]],'#f2ede1',2.8);
 line([[-6,-22],[0,-35]],'#172a3b',10);line([[-6,-22],[0,-35]],shirt,7.8);rect(-7,-33,4,11,'#f1f8d3');line([[1,-32],[6,-26],[13,-22]],'#273645',4.7);line([[1,-32],[6,-26],[13,-22]],skin,3);circle(4,-41,6.1,skin,'#2d3742');ellipse(3,-45,7.5,4.2,shirt);line([[-3,-44],[10,-44]],'#d5ecf1',1.7);circle(8,-40,1.1,'#203040');
 ctx.restore();
}
function draw(s,selected=null,hover=null,particles=[],now=0){const l=E.level(s.index),time=s.phase==='running'?s.time:now*.35;ctx.clearRect(0,0,W,H);backdrop(l,time);scenery(l,s);for(const p of [...l.forks,...l.hazards])hazard(l,s,p,time,selected,p.id===hover);if(s.phase==='planning'){const group=[0,1,2].map((n)=>({id:n,x:52+n*20,lane:0,branch:null,stage:'ride',jump:0,pedal:0}));group.forEach(r=>cyclist(r,l,time,true))}for(const r of s.riders)cyclist(r,l,time);
 for(const p of particles){ctx.globalAlpha=Math.min(1,p.life/.22);circle(p.x,p.y,p.size,p.color);ctx.globalAlpha=1}
 // strip of the remaining convoy, clearly visible even against the background
 round(12,12,245,35,8,'#132d40dd','#d6e8df70');text(l.area.toUpperCase(),24,29,12,'#e7f6e5','left');round(813,12,215,35,8,'#132d40dd','#d6e8df70');text('NIVELL '+(s.index+1)+' · '+l.name,920,29,12,'#eff5da');
 round(12,473,1016,60,10,'#102b3bdc','#b2d9d36b');text('CARAVANA',29,490,11,'#c7e1df','left');for(let i=0;i<l.count;i++){const r=s.riders.find(a=>a.id===i),xx=32+i*26,yy=514,c=r?.stage==='saved'?'#98e6ac':r?.stage==='stranded'?'#ed9c87':r?.stage==='ride'?'#ffd17f':'#627f88';circle(xx,yy,7,c,'#9badaf',.7);if(r?.stage==='saved')text('✓',xx,yy,10,'#274c45');if(r?.stage==='stranded')text('×',xx,yy,11,'#583b39')}
 text(s.saved+' / '+l.count+' al BiciPark',1007,492,15,'#a4edb8','right');text('Objectiu: '+l.goal+' · '+s.lost+' assistits',1007,515,11,'#c3dce2','right');
}
return {draw,spotPosition(l,p){return {x:p.x,y:lowY(l,p)-73}}}
}
return {make}
});
