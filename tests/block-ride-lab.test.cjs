const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('../block-ride-lab/engine.js');
const run=(s,held,sec)=>{for(let i=0;i<Math.round(sec*60);i++)E.tick(s,held,1/60)};
test('four modes expose separate playable states and deterministic geometric shapes',()=>{assert.deepEqual(Object.keys(E.modes),['blocks','cargo','rider','beat']);for(const m of Object.keys(E.modes)){assert.deepEqual(E.create(m,7),E.create(m,7));assert.equal(E.create(m).status,'play')};let p=[[0,0],[1,0],[0,1]];const norm=x=>x.map(v=>v.join(',')).sort();let r=p;for(let i=0;i<4;i++)r=E.rotate(r);assert.deepEqual(norm(r),norm(p));});
test('Pedal Blocks rider moves, rotates, jumps, fills a row, and drops automatically',()=>{const s=E.create('blocks');E.action(s,'right');assert.equal(s.col,5);E.action(s,'up');assert(s.jump>0);s.board[7].fill(1);s.board[7][5]=0;s.piece={cells:[[0,0]],color:2};assert(E.action(s,'main'));assert.equal(s.rows,1);assert(s.board[7].every(x=>!x));assert(s.score>=260);s.timer=.01;const n=s.placed;E.tick(s,{},.03);assert.equal(s.placed,n+1);});
test('Pedal Blocks detects a full stack and freezes after the end',()=>{const s=E.create('blocks');s.board[0].fill(1);assert(!E.action(s,'main'));assert.equal(s.status,'over');let snap=JSON.stringify(s);run(s,{},1);assert.equal(JSON.stringify(s),snap)});
test('Cargo rider physically collects the arriving package, then can place, rotate and deliver four packages',()=>{const s=E.create('cargo');run(s,{},2.1);assert.equal(s.phase,'pack');s.pack={cells:[[0,0],[1,0]],color:1};E.action(s,'rotate');assert.deepEqual(E.size(s.pack.cells),{w:1,h:2});E.action(s,'main');assert.equal(s.loaded,1);for(let i=1;i<4;i++){s.phase='pack';s.pack={cells:[[0,0]],color:i+1};s.cx=i+1;s.cy=3;assert(E.action(s,'main'));}assert.equal(s.phase,'deliver');const points=s.score;E.action(s,'main');assert.equal(s.delivered,1);assert.equal(s.phase,'ride');assert(s.score>points&&s.board.flat().every(v=>!v));});
test('Cargo rejects overlap and out-of-bounds, discard keeps the game playable',()=>{const s=E.create('cargo');s.phase='pack';s.pack={cells:[[0,0],[1,0]],color:1};s.board[0][0]=2;assert(!E.action(s,'main'));assert.equal(s.loaded,0);assert(E.action(s,'discard'));assert.equal(s.phase,'ride');assert.equal(s.misses,1)});
test('Block Rider needs a correctly rotated bridge, crossing a gap is safe with bridge and motion is real',()=>{const s=E.create('rider');const g=E.targetGap(s);assert(g);assert(!E.action(s,'main'));assert(E.action(s,'rotate'));assert(E.action(s,'main'));assert(g.done);assert.equal(s.bridges,1);run(s,{right:true},2.1);assert(s.x>g.x+g.width);assert.equal(s.hearts,3);});
test('Block Rider falling loses a life and restarts safely before the gap; a jump launches from ground',()=>{const s=E.create('rider');assert(E.action(s,'up'));assert(s.air>0);assert(!E.action(s,'up'));run(s,{},1);run(s,{right:true},2);assert.equal(s.hearts,2);assert(s.x<s.gaps[0].x);});
test('Pedal Beat requires correct lane and timing, creates a mosaic bonus and counts misses',()=>{const s=E.create('beat'),n=s.notes[0];s.lane=n.lane;s.time=n.at;assert(E.action(s,'main'));assert.equal(s.combo,1);assert.equal(s.hit,1);assert(!E.action(s,'main'));for(const n of s.notes.slice(1,8)){s.time=n.at;s.lane=n.lane;assert(E.action(s,'main'));}assert.equal(s.hit,8);assert.equal(s.mosaic.length,0);assert(s.score>=1000);s.time=s.notes[8].at+.26;E.tick(s,{},.01);assert(s.misses>=1)});
test('all four demos have direct links, keyboard/touch controls and persistent score, plus catalog and offline assets',()=>{const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');const html=read('block-ride-lab/index.html'),js=read('block-ride-lab/game.js');for(const m of Object.keys(E.modes))assert(html.includes('data-mode="'+m+'"'));assert.match(js,/URLSearchParams/);assert.match(js,/pointercancel/);assert.match(js,/localStorage\.setItem/);assert.match(read('explora/data/modules.js'),/id: "block-ride-lab"/);assert.match(read('sw.js'),/block-ride-lab\/game\.js\?v=3/);});
test('all four canvas demos render, start, pause, resume and switch through the real DOM',()=>{
 const {JSDOM}=require('jsdom'),root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
 const dom=new JSDOM(read('block-ride-lab/index.html'),{runScripts:'outside-only',url:'https://example.test/block-ride-lab/'});
 const w=dom.window;let frame;const gradient={addColorStop(){}};const context=new Proxy({createLinearGradient(){return gradient},createRadialGradient(){return gradient}}, {get(o,k){return k in o?o[k]:()=>{}},set(o,k,v){o[k]=v;return true}});
 w.HTMLCanvasElement.prototype.getContext=()=>context;w.requestAnimationFrame=fn=>{frame=fn;return 1};w.eval(read('block-ride-lab/engine.js'));w.eval(read('block-ride-lab/game.js'));
 for(const k of Object.keys(E.modes)){w.document.querySelector('[data-mode="'+k+'"]').click();assert.equal(w.document.querySelector('#gameName').textContent,E.modes[k].name);w.document.querySelector('#start').click();assert(w.document.querySelector('#overlay').hidden);frame(100);frame(116);w.document.querySelector('#pause').click();assert(!w.document.querySelector('#overlay').hidden);w.document.querySelector('#start').click();assert(w.document.querySelector('#overlay').hidden);}
 dom.window.close();
});
test('completing two rows raises the level and shortens the next drop timer',()=>{
 const s=E.create('blocks');for(let i=0;i<2;i++){s.board[7].fill(1);s.board[7][s.col]=0;s.piece={cells:[[0,0]],color:2};assert(E.action(s,'main'));}
 assert.equal(s.level,2);assert(s.timer<12);assert.equal(s.timer,E.blockTime(s));s.level=100;assert.equal(E.blockTime(s),4.5);
});
test('rhythm medals reward actual hits; an empty run is never a victory',()=>{
 const s=E.create('beat');run(s,{},33);assert.equal(s.status,'over');assert.equal(E.beatMedal(s),'Sense medalla');
 const p=E.create('beat');for(const n of p.notes.slice(0,38)){p.lane=n.lane;p.time=n.at;assert(E.action(p,'main'));}
 run(p,{},5);assert.equal(p.status,'win');assert.equal(E.beatMedal(p),'Or');
});
test('braking wins over acceleration to let the rider safely stop before a gap',()=>{
 const s=E.create('rider');s.v=100;E.tick(s,{left:true,right:true},.05);assert(s.v<100);
});
