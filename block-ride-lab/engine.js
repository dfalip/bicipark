/* Four original bicycle + geometric puzzle prototypes. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BlockRideLab=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),W=840,H=530;
const colors=['#65f3c4','#ffca70','#b5a2ff','#70c9ff','#ff88a9'];
const modes={
 blocks:{name:'Pedal Blocks',tag:'A · Construcció',desc:'Pedala pel terrat i deixa caure formes per completar files de la ciutat.',goal:'Omple files senceres per guanyar 250 punts. Cada dues files puges de nivell i tens menys temps per col·locar la següent peça.',controls:[['← →','Desplaça la bici'],['↑','Salta'],['R','Gira la forma'],['Espai','Deixa-la caure']]},
 cargo:{name:'CargoBike Puzzle',tag:'B · Repartiment',desc:'Recull paquets amb la bici de càrrega i encaixa’ls a la caixa.',goal:'Munta una càrrega de 4 paquets i entrega-la. Reparteix el pes entre els dos costats per sumar bonificacions.',controls:[['← →','Canvia de carril'],['↑ ↓ ← →','Col·loca el paquet'],['R','Gira el paquet'],['Espai','Carrega / entrega'],['X','Descarta el paquet']]},
 rider:{name:'Block Rider',tag:'C · Plataformes',desc:'Construeix ponts de colors mentre pedales per una pista suspesa.',goal:'Gira la peça fins que encaixi sobre el buit, col·loca-la i avança fins a la meta. També pots saltar els buits petits.',controls:[['← →','Frena / pedala'],['↑','Salta'],['R','Gira el pont'],['Espai','Construeix el pont']]},
 beat:{name:'Pedal Beat',tag:'D · Ritme',desc:'Canvia de carril i recull cristalls geomètrics al ritme de la pista.',goal:'Prem Espai quan la peça del teu carril creui la línia d’encert. Completa mosaics amb combos. Aconsegueix bronze (50%), plata (75%) o or (90%). Activa el so per sentir el pols musical.',controls:[['← →','Canvia de carril'],['Espai','Recull al ritme']]}
};
const shapes=[[[0,0]],[[0,0],[1,0]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[2,0],[0,1],[2,1]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1],[1,2]]];
const copy=a=>a.map(([x,y])=>[x,y]);
function size(a){return {w:Math.max(...a.map(p=>p[0]))+1,h:Math.max(...a.map(p=>p[1]))+1}}
function rotate(a){const h=size(a).h;return a.map(([x,y])=>[h-1-y,x])}
const grid=(cols,rows)=>Array.from({length:rows},()=>Array(cols).fill(0));
function rand(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function piece(s){if(!s.bag?.length){s.bag=shapes.map((_,i)=>i);for(let i=s.bag.length-1;i>0;i--){const j=Math.floor(rand(s)*(i+1));[s.bag[i],s.bag[j]]=[s.bag[j],s.bag[i]]}}const type=s.bag.pop();return {cells:copy(shapes[type]),color:1+Math.floor(rand(s)*colors.length),type}}
function base(mode,seed){return {mode,seed:seed>>>0,score:0,time:0,status:'play',notice:'',noticeTime:0,events:[],actionGap:0}}
function notify(s,msg,type='good'){s.notice=msg;s.noticeTime=2.1;s.events.push(type)}
function create(mode,seed=57,daily=false){
 if(!modes[mode])mode='blocks';const s=base(mode,seed);
 if(mode==='blocks'){Object.assign(s,{board:grid(10,8),col:4,rows:0,placed:0,jump:0,fall:null,timer:12,level:1,piece:piece(s),next:piece(s)})}
 if(mode==='cargo'){Object.assign(s,{board:grid(6,4),lane:1,road:[],spawn:1,phase:'ride',pack:null,cx:0,cy:0,loaded:0,delivered:0,misses:0,drive:0}); s.road.push({lane:1,y:80,pack:piece(s)});}
 if(mode==='rider'){const gaps=[{x:530,w:2},{x:1090,w:3},{x:1750,w:4},{x:2430,w:2},{x:3090,w:3},{x:3760,w:4}].map((g,i)=>({...g,width:g.w*48,done:false,angle:i%2?0:1}));Object.assign(s,{x:100,v:0,air:0,vy:0,gaps,bridges:0,hearts:3,checkpoint:100,finish:4320,failFlash:0})}
 if(mode==='beat'){Object.assign(s,{lane:1,combo:0,bestCombo:0,hit:0,misses:0,mosaic:[],notes:Array.from({length:42},(_,i)=>({lane:(i*5+Math.floor(i/3))%3,at:2.8+i*.68,color:i%5+1,judged:false})),lastBeat:-1});if(daily){let lane=1;for(const n of s.notes){lane=clamp(lane+(rand(s)>.5?1:-1),0,2);n.lane=lane}}}
 return s;
}
function fits(board,cells,cx,cy,allowAbove=false){return cells.every(([x,y])=>{const X=cx+x,Y=cy+y;return X>=0&&X<board[0].length&&Y<board.length&&(Y<0?allowAbove:!board[Y][X])})}
function stamp(board,p,x,y){for(const [a,b] of p.cells)board[y+b][x+a]=p.color}
function landing(s){const w=size(s.piece.cells).w,x=clamp(s.col-Math.floor((w-1)/2),0,10-w);let y=-size(s.piece.cells).h;while(fits(s.board,s.piece.cells,x,y+1,true))y++;return {x,y,valid:fits(s.board,s.piece.cells,x,y)}}
function resolveBlock(s){const p=landing(s);if(!p.valid){s.status='over';notify(s,'La ciutat està plena!','bad');return false;}
 stamp(s.board,s.piece,p.x,p.y);s.fall={cells:copy(s.piece.cells),color:s.piece.color,x:p.x,y:p.y,t:.3};s.score+=s.piece.cells.length*10;s.placed++;let filled=s.board.filter(row=>row.every(Boolean)).length;
 if(filled){s.board=s.board.filter(row=>!row.every(Boolean));while(s.board.length<8)s.board.unshift(Array(10).fill(0));s.rows+=filled;s.score+=filled*250;notify(s,filled+' fila'+(filled>1?'es':'')+' completada'+(filled>1?'es':'')+'!')}
 else notify(s,'Forma col·locada','place');s.piece=s.next;s.next=piece(s);s.level=1+Math.floor(s.rows/2);s.timer=blockTime(s);return true;}
function blockTime(s){return Math.max(4.5,12-(s.level-1)*1.2)}
function beatMedal(s){const ratio=s.hit/s.notes.length;return ratio>=.9?'Or':ratio>=.75?'Plata':ratio>=.5?'Bronze':'Sense medalla'}
function roadPack(s){return {lane:Math.floor(rand(s)*3),y:-35,pack:piece(s)}}
function cargoBalance(s){let l=0,r=0;for(const row of s.board)row.forEach((v,i)=>{if(v){if(i<3)l++;else r++}});return {l,r,diff:Math.abs(l-r)}}
function cargoLoad(s){if(s.phase!=='pack'||!fits(s.board,s.pack.cells,s.cx,s.cy)){notify(s,'Aquí no hi cap!','bad');return false;}stamp(s.board,s.pack,s.cx,s.cy);s.loaded++;s.score+=s.pack.cells.length*25;notify(s,'Paquet carregat!');s.pack=null;s.phase=s.loaded>=4?'deliver':'ride';return true;}
function cargoDeliver(s){if(s.phase!=='deliver')return false;const diff=cargoBalance(s).diff,bonus=Math.max(0,200-diff*30);s.score+=300+bonus;s.board=grid(6,4);s.loaded=0;s.delivered++;s.phase='ride';s.road=[];s.spawn=.4;notify(s,'Entrega feta! +'+(300+bonus));return true}
function targetGap(s){return s.gaps.find(g=>!g.done&&g.x+g.width>s.x-15&&g.x-s.x<440)}
function rideBridge(s){const g=targetGap(s);if(!g){notify(s,'Acosta’t al següent buit','bad');return false}if(g.angle%2){notify(s,'Gira el pont amb R','bad');return false}g.done=true;s.bridges++;s.score+=g.w*75;notify(s,'Pont construït! +'+g.w*75);return true}
function beatHit(s){const n=s.notes.filter(n=>!n.judged&&n.lane===s.lane&&Math.abs(n.at-s.time)<=.24).sort((a,b)=>Math.abs(a.at-s.time)-Math.abs(b.at-s.time))[0];if(!n){s.combo=0;notify(s,'Fora de ritme','bad');return false}
 n.judged=true;n.hit=true;s.hit++;s.combo++;s.bestCombo=Math.max(s.bestCombo,s.combo);const perfect=Math.abs(n.at-s.time)<.105;s.score+=(perfect?100:60)+Math.min(s.combo,10)*8;s.mosaic.push(n.color);if(s.mosaic.length===8){s.mosaic=[];s.score+=300;notify(s,'Mosaic complet! +300')}else notify(s,perfect?'PERFECTE! ×'+s.combo:'BÉ! ×'+s.combo);return true;}
function action(s,k){
 if(s.status!=='play')return false;
 if(s.mode==='blocks'){
 if(k==='left'||k==='right'){s.col=clamp(s.col+(k==='left'?-1:1),0,9);return true}
 if(k==='up'&&!s.jump){s.jump=.48;return true}
 if(k==='rotate'){s.piece.cells=rotate(s.piece.cells);return true}if(k==='main')return resolveBlock(s);
 }
 if(s.mode==='cargo'){
 if(s.phase==='ride'&&(k==='left'||k==='right')){s.lane=clamp(s.lane+(k==='left'?-1:1),0,2);return true}
 if(s.phase==='deliver'&&k==='main')return cargoDeliver(s);
 if(s.phase==='pack'){
 if(k==='rotate'){s.pack.cells=rotate(s.pack.cells);const a=size(s.pack.cells);s.cx=clamp(s.cx,0,6-a.w);s.cy=clamp(s.cy,0,4-a.h);return true}
 if(k==='main')return cargoLoad(s);
 if(k==='discard'){s.pack=null;s.phase='ride';s.misses++;notify(s,'Paquet descartat','bad');return true}
 const a=size(s.pack.cells);if(k==='left'||k==='right')s.cx=clamp(s.cx+(k==='left'?-1:1),0,6-a.w);else if(k==='up'||k==='down')s.cy=clamp(s.cy+(k==='up'?-1:1),0,4-a.h);else return false;return true;
 }}
 if(s.mode==='rider'){
 if(k==='up'&&s.air===0){s.air=1;s.vy=325;return true}
 if(k==='rotate'){const g=targetGap(s);if(g){g.angle=(g.angle+1)%2;return true}}
 if(k==='main')return rideBridge(s);
 }
 if(s.mode==='beat'){
 if(k==='left'||k==='right'){s.lane=clamp(s.lane+(k==='left'?-1:1),0,2);return true}
 if(k==='main')return beatHit(s);
 }return false
}
function tick(s,held={},dt=1/60){
 if(s.status!=='play'||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);s.time+=dt;s.noticeTime=Math.max(0,s.noticeTime-dt);
 if(s.mode==='blocks'){s.jump=Math.max(0,s.jump-dt);if(s.fall){s.fall.t-=dt;if(s.fall.t<=0)s.fall=null} s.timer-=dt;if(s.timer<=0)resolveBlock(s);}
 if(s.mode==='cargo'&&s.phase==='ride'){
 s.drive+=dt*190;s.spawn-=dt;if(s.spawn<=0){s.road.push(roadPack(s));s.spawn=Math.max(.65,1.15-s.delivered*.04)}
 for(const o of s.road){o.y+=dt*Math.min(260,155+s.delivered*12);if(o.y>=380&&o.y<=445&&o.lane===s.lane&&!o.dead&&s.phase==='ride'){o.dead=true;s.pack=o.pack;s.phase='pack';s.cx=0;s.cy=0;notify(s,'Col·loca el paquet a la caixa','place')}else if(o.y>460&&!o.dead){o.dead=true;s.misses++;}}
 s.road=s.road.filter(o=>!o.dead);
 }
 if(s.mode==='rider'){
 s.failFlash=Math.max(0,s.failFlash-dt);const accel=held.left?-520:held.right?380:-115;
 s.v=clamp(s.v+accel*dt,0,335);const prev=s.x;s.x=clamp(s.x+s.v*dt,36,s.finish);
 if(s.air>0){s.air+=s.vy*dt;s.vy-=760*dt;if(s.air<=0){s.air=0;s.vy=0}}
 const crossed=s.gaps.find(g=>!g.done&&s.x>g.x+12&&s.x<g.x+g.width-12&&s.air<=0);if(crossed){s.hearts--;s.failFlash=.6;s.x=Math.max(70,crossed.x-140);s.v=0;s.air=0;s.vy=0;notify(s,'Has caigut! Construeix un pont.','bad');if(!s.hearts)s.status='over';}
 if(s.x>=s.finish){s.status='win';s.score+=500+s.hearts*100;notify(s,'Meta conquerida!')}
 }
 if(s.mode==='beat'){
 const b=Math.floor((s.time-.08)/.68);if(b>=0&&b!==s.lastBeat){s.lastBeat=b;s.events.push('beat')}
 for(const n of s.notes)if(!n.judged&&s.time>n.at+.25){n.judged=true;s.combo=0;s.misses++}
 if(s.notes.every(n=>n.judged)){s.status=s.hit>=s.notes.length*.5?'win':'over';s.score+=s.hit*10;notify(s,s.status==='win'?'Pista completada · '+beatMedal(s):'Prova d’encertar almenys la meitat de les peces.',s.status==='win'?'good':'bad')}
 }
}
return {W,H,colors,modes,shapes,size,rotate,create,action,tick,fits,landing,targetGap,cargoBalance,blockTime,beatMedal,clamp};
});
