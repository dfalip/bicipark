'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const hub=path.join(root,'explora');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const load=()=>import('data:text/javascript;base64,'+Buffer.from(read('explora/data/modules.js')).toString('base64'));

test('Explora discovery UI and module registry have valid JavaScript syntax',()=>{
  for(const name of ['explora/app.js','explora/data/modules.js']){
    execFileSync(process.execPath,['--check',path.join(root,name)],{stdio:'pipe'});
  }
  for(const id of ['categoryNavigation','moduleGrid','moduleSearch','moduleResults']){
    assert.match(read('explora/index.html'),new RegExp('id="'+id+'"'));
  }
  assert.match(read('explora/app.js'),/URLSearchParams/);
  assert.match(read('explora/app.js'),/normalizeSearch/);
});
test('All linked playable games exist and have unique IDs',async()=>{
  const {biciparkModules,moduleCategories}=await load();
  const games=biciparkModules.filter(item=>item.category==='games' && item.enabled);
  assert.ok(games.length>=6);
  assert.ok(games.some(item=>item.id==='geo-sprint'));
  assert.ok(games.some(item=>item.id==='bike-jump'));
  assert.ok(games.some(item=>item.id==='bike-cannon'));
  assert.ok(games.some(item=>item.id==='joc-3clics'));
  assert.equal(new Set(biciparkModules.map(item=>item.id)).size,biciparkModules.length);
  assert.ok(moduleCategories.some(item=>item.id==='games'));
  for(const item of games){
    const file=path.resolve(hub,item.href.split(/[?#]/)[0]);
    const html=file.endsWith('.html') ? file : path.join(file,'index.html');
    assert.ok(fs.existsSync(html),'Missing playable page: '+item.id);
  }
});

test('The home page exposes the arcade mission hub without hiding the bicycle map',()=>{
 const html=read('index.html');
 assert.match(html,/href="\.\/explora\/\?category=games#playMissions"/);
 assert.match(html,/Jocs i reptes/);
 assert.match(html,/Repte del dia/);
 assert.match(html,/href="\.\/mapa-ciclista\.html"/);
 const hub=read('explora/index.html');
 assert.match(hub,/id="playMissions"/);
});

test('Bike Battle is discoverable on the home page and in the playable games catalog',async()=>{
  const {biciparkModules}=await load();
  const battle=biciparkModules.find(item=>item.id==='bike-battle');
  assert.equal(battle.category,'games');
  assert.equal(battle.enabled,true);
  assert.equal(battle.href,'../bike-battle/');
  assert.match(read('index.html'),/href="\.\/bike-battle\/"/);
  assert.match(read('bike-battle/index.html'),/href="\.\.\/explora\/\?category=games"/);
});
test('every Block Ride mode is individually discoverable with its own direct link',async()=>{
 const {biciparkModules}=await load();
 for(const mode of ['blocks','cargo','rider','beat']){
  const entry=biciparkModules.find(m=>m.href==='../block-ride-lab/?demo='+mode);
  assert(entry&&entry.enabled&&entry.category==='games',mode);
 }
});
