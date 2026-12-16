/* Pedal Convoy | original, route-planning bicycle rescue puzzle. */
(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.PedalConvoy=v})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=1040,H=550,START=62,EXIT=975,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const TOOLS={
 bridge:{name:'Passarel·la',icon:'▰',color:'#67d8e9',desc:'Creua qualsevol buit o bassal. La necessites als buits grans.'},
 ramp:{name:'Rampa',icon:'◢',color:'#ffc775',desc:'Permet saltar un buit curt o una barrera.'},
 signal:{name:'Semàfor',icon:'●',color:'#ff8695',desc:'Atura el trànsit i permet passar amb seguretat.'},
 repair:{name:'Taller mòbil',icon:'✚',color:'#9de7a6',desc:'Evita les punxades als trams amb grava.'},
 route:{name:'Desviament',icon:'↗',color:'#bea4ff',desc:'Obre el camí superior en una bifurcació.'}
};
const HAZARDS={
 short:{name:'Buit curt',icon:'↔',color:'#f9ba7b',tools:['bridge','ramp'],hint:'Passarel·la o rampa'},
 long:{name:'Buit gran',icon:'≈',color:'#6bd4ee',tools:['bridge'],hint:'Només passarel·la'},
 block:{name:'Obres',icon:'▲',color:'#ff9d6c',tools:['ramp'],hint:'Rampa'},
 traffic:{name:'Trànsit',icon:'!',color:'#ff8290',tools:['signal'],hint:'Semàfor'},
 gravel:{name:'Grava',icon:'✳',color:'#b1d5a1',tools:['repair','bridge'],hint:'Taller mòbil o passarel·la'},
 junction:{name:'Bifurcació',icon:'↗',color:'#bea4ff',tools:['route'],hint:'Desviament cap al camí superior'}
};
const h=(id,x,type,lane=0,branch=null)=>({id,x,type,lane,branch});const j=(id,x,end)=>({id,x,end,type:'junction',lane:0});
const L=[
 {name:'Primer passeig',area:'Parc urbà',theme:'park',count:8,goal:7,seconds:34,stock:{bridge:1,ramp:1},forks:[],hazards:[h('a',355,'short'),h('b',690,'block')],tip:'Reserva la rampa per a les obres. Una passarel·la és perfecta per al primer buit.',solution:{a:'bridge',b:'ramp'}},
 {name:'Hora punta',area:'Barri residencial',theme:'city',count:10,goal:8,seconds:37,stock:{signal:1,ramp:1,repair:1},forks:[],hazards:[h('a',265,'traffic'),h('b',535,'block'),h('c',790,'gravel')],tip:'Protegeix la cruïlla, salta les obres i prepara el taller.',solution:{a:'signal',b:'ramp',c:'repair'}},
 {name:'Creuant el canal',area:'Riba del riu',theme:'river',count:12,goal:10,seconds:38,stock:{bridge:1,ramp:2},forks:[],hazards:[h('a',245,'short'),h('b',535,'long'),h('c',805,'block')],tip:'El buit gran només es pot salvar amb una passarel·la.',solution:{a:'ramp',b:'bridge',c:'ramp'}},
 {name:'La via verda',area:'Parc de la serra',theme:'forest',count:12,goal:10,seconds:40,stock:{route:1,ramp:1,repair:1},forks:[j('desviament',205,690)],hazards:[h('a',365,'traffic',0,'desviament'),h('b',560,'long',0,'desviament'),h('c',450,'short',1,'desviament'),h('d',820,'gravel')],tip:'El camí superior evita dos obstacles de la via principal. Mira les dues rutes abans de gastar eines.',solution:{desviament:'route',c:'ramp',d:'repair'}},
 {name:'Dos camins',area:'Bosc de pins',theme:'forest',count:14,goal:12,seconds:41,stock:{route:1,bridge:1,ramp:1,signal:1},forks:[j('f1',150,455),j('f2',525,880)],hazards:[h('a',300,'long',0,'f1'),h('b',305,'short',1,'f1'),h('c',700,'traffic',0,'f2'),h('d',705,'block',1,'f2')],tip:'Només pots desviar una vegada. Quina ruta pots arreglar amb les altres eines?',solution:{a:'bridge',f2:'route',d:'ramp'}},
 {name:'Encreuament de vies',area:'Estació i canal',theme:'city',count:15,goal:13,seconds:43,stock:{route:1,bridge:1,repair:1},forks:[j('f1',150,485),j('f2',540,890)],hazards:[h('a',255,'short',0,'f1'),h('b',370,'traffic',0,'f1'),h('c',320,'long',1,'f1'),h('d',710,'gravel',0,'f2'),h('e',715,'block',1,'f2')],tip:'Sense semàfor, cal evitar la cruïlla. A l’altra bifurcació, el taller és suficient.',solution:{f1:'route',c:'bridge',d:'repair'}},
 {name:'Ruta costanera',area:'Passeig marítim',theme:'coast',count:16,goal:14,seconds:45,stock:{route:1,bridge:1,ramp:1,signal:1,repair:1},forks:[j('f1',135,460),j('f2',500,880)],hazards:[h('a',250,'long',0,'f1'),h('b',320,'gravel',0,'f1'),h('c',290,'block',1,'f1'),h('d',625,'traffic',0,'f2'),h('e',748,'gravel',0,'f2'),h('f',690,'long',1,'f2')],tip:'Les dues rutes són possibles, però has de decidir on et surt més a compte el desviament.',solution:{f1:'route',c:'ramp',d:'signal',e:'repair'}},
 {name:'La gran caravana',area:'Ciutat del futur',theme:'night',count:18,goal:16,seconds:48,stock:{route:1,bridge:2,ramp:1,signal:1,repair:1},forks:[j('f1',145,455),j('f2',505,860)],hazards:[h('a',260,'traffic',0,'f1'),h('b',360,'long',0,'f1'),h('c',290,'short',1,'f1'),h('d',620,'long',0,'f2'),h('e',752,'gravel',0,'f2'),h('f',690,'traffic',1,'f2'),h('g',922,'block')],tip:'El final necessita una rampa. Compta els recursos i busca la combinació més eficient.',solution:{f1:'route',c:'bridge',d:'bridge',e:'repair',g:'ramp'}}
];
// Explicit verified starting solutions. Each scenario is original; different solutions can work.
function level(n){return L[clamp(Number(n)||0,0,L.length-1)]}
function create(index=0){index=clamp(Math.floor(index)||0,0,L.length-1);const l=L[index];const inv=Object.fromEntries(Object.keys(TOOLS).map(k=>[k,l.stock[k]||0]));return {index,phase:'planning',time:0,remaining:l.seconds,spawnTimer:0,spawned:0,saved:0,lost:0,riders:[],placements:{},inventory:inv,locked:{},events:[],history:[],score:0,stars:0,reason:'',speed:1};}
function getSpot(s,id){const l=L[s.index];return l.hazards.find(p=>p.id===id)||l.forks.find(p=>p.id===id)}
function place(s,id,tool){if(!['planning','running','paused'].includes(s.phase))return {ok:false,why:'Partida acabada.'};const p=getSpot(s,id);if(!p||!TOOLS[tool])return {ok:false,why:'Tria una eina i un punt de la ruta.'};if(s.locked[id])return {ok:false,why:'Aquest punt ja ha estat utilitzat.'};if(!HAZARDS[p.type].tools.includes(tool))return {ok:false,why:HAZARDS[p.type].hint+'.'};const old=s.placements[id];if(old===tool)return {ok:false,why:'Ja hi ha aquesta eina.'};if(s.inventory[tool]<=0)return {ok:false,why:'No et queden unitats.'};if(old)s.inventory[old]++;s.inventory[tool]--;s.placements[id]=tool;s.history.push({id,old,tool});s.events.push({kind:'build',x:p.x,lane:p.lane,color:TOOLS[tool].color});return {ok:true,why:'S’ha instal·lat: '+TOOLS[tool].name+'.'}}
function remove(s,id){if(!['planning','running','paused'].includes(s.phase)||s.locked[id]||!s.placements[id])return false;const tool=s.placements[id];s.inventory[tool]++;delete s.placements[id];s.history.push({id,old:tool,tool:null});return true}
function undo(s){if(!['planning','running','paused'].includes(s.phase))return false;while(s.history.length){const a=s.history.pop();if(s.locked[a.id])continue;const current=s.placements[a.id];if(current)s.inventory[current]++;if(a.old){if(s.inventory[a.old]<1){if(current)s.inventory[current]--;continue;}s.placements[a.id]=a.old;s.inventory[a.old]--}else delete s.placements[a.id];return true}return false}
function start(s){if(s.phase==='planning'){s.phase='running';return true}return false}
function pause(s){if(s.phase==='running'){s.phase='paused';return true}if(s.phase==='paused'){s.phase='running';return true}return false}
function setSpeed(s,v){s.speed=[1,2,3].includes(v)?v:1}
function forkActive(s,id){return s.placements[id]==='route'}
function plannedActive(s,p){return p.type==='junction'||!p.branch||(p.lane===Number(forkActive(s,p.branch)))}
function pathY(l,x,lane,branch){if(!lane)return 389;const f=l.forks.find(a=>a.id===branch)||l.forks.find(a=>x>=a.x&&x<=a.end);if(!f)return 389;const t=clamp(Math.min((x-f.x)/53,(f.end-x)/53),0,1);const smooth=t*t*(3-2*t);return 389-145*smooth}
function emit(s,kind,r,color){s.events.push({kind,x:r.x,lane:r.lane,branch:r.branch,color});if(s.events.length>80)s.events.shift()}
function settle(s){if(s.saved+s.lost<L[s.index].count)return;const l=L[s.index];s.phase=s.saved>=l.goal?'won':'lost';const unused=Object.values(s.inventory).reduce((a,b)=>a+b,0);s.stars=s.phase==='won'?(s.saved===l.count?3:s.saved>=l.goal+1?2:1):0;s.score=s.saved*100+unused*30+Math.round(s.remaining)*5;s.reason=s.phase==='won'?(s.saved===l.count?'Tothom a port segur!':'Ruta completada!'):'Cal rescatar més ciclistes.'}
function step(s,dt=1/60){if(s.phase!=='running')return;dt=clamp(Number(dt)||0,0,.033);if(!dt)return;dt*=s.speed;const l=L[s.index];s.time+=dt;s.remaining=Math.max(0,l.seconds-s.time);s.spawnTimer-=dt;
 if(s.spawned<l.count&&s.spawnTimer<=0){const n=s.spawned++;s.riders.push({id:n,x:START,lane:0,branch:null,stage:'ride',speed:79+(n%4)*2.1,jump:0,wait:0,fade:0,passed:{},pedal:n*.8});s.spawnTimer+=.65;}
 for(const r of s.riders){if(r.stage!=='ride'){r.fade+=dt;continue}
 if(r.wait>0){r.wait=Math.max(0,r.wait-dt);continue}
 const before=r.x,next=before+r.speed*dt;r.pedal+=dt*8;r.jump=Math.max(0,r.jump-dt);
 const pieces=[...l.forks,...l.hazards].sort((a,b)=>a.x-b.x);
 for(const p of pieces){if(r.passed[p.id]||p.x<=before||p.x>next)continue;r.passed[p.id]=true;
 if(p.type==='junction'){if(forkActive(s,p.id)){s.locked[p.id]=true;r.lane=1;r.branch=p.id;emit(s,'turn',r,'#b9a2ff')}continue}
 if(r.lane!==p.lane||(p.lane===1&&r.branch!==p.branch))continue;
 const tool=s.placements[p.id];if(!HAZARDS[p.type].tools.includes(tool)){r.x=p.x;r.stage='stranded';r.fade=0;s.lost++;emit(s,'lost',r,'#ffb37b');break}
 s.locked[p.id]=true;if(tool==='ramp')r.jump=.66;else if(tool==='repair')r.wait=.14;else if(tool==='signal')r.wait=.12;emit(s,'pass',r,TOOLS[tool].color);
 }
 if(r.stage!=='ride')continue;r.x=next;const f=l.forks.find(q=>q.id===r.branch);if(f&&r.x>=f.end){r.lane=0;r.branch=null;}
 if(r.x>=EXIT){r.x=EXIT;r.stage='saved';r.fade=0;s.saved++;emit(s,'saved',r,'#a4f3af')}
 }
 if(s.remaining===0){for(const r of s.riders)if(r.stage==='ride'){r.stage='stranded';r.fade=0;s.lost++}s.lost+=l.count-s.spawned;s.spawned=l.count;}
 settle(s);
}
function report(s){const l=L[s.index];return {total:l.count,goal:l.goal,saved:s.saved,lost:s.lost,remaining:Math.max(0,Math.ceil(s.remaining)),active:s.riders.filter(r=>r.stage==='ride').length,notStarted:l.count-s.spawned}}
return {W,H,START,EXIT,TOOLS,HAZARDS,LEVELS:L,level,create,getSpot,place,remove,undo,start,pause,setSpeed,forkActive,plannedActive,pathY,step,report}
});
