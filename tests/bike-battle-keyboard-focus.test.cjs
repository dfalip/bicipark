'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

test('Bike Battle leaves focused native controls to the browser', () => {
  const code = fs.readFileSync(path.join(__dirname, '../bike-battle/game.js'), 'utf8');
  const handlers = {};
  const element = id => ({
    id, value: id === 'angle' ? '45' : '75', min: '10', max: '100',
    textContent: '', disabled: false,
    setAttribute() {}, getContext() { return { createLinearGradient() { return { addColorStop() {} }; } }; }
  });
  const nodes = new Map();
  const document = {
    getElementById(id) { if (!nodes.has(id)) nodes.set(id, element(id)); return nodes.get(id); },
    documentElement: { lang: 'ca' }
  };
  const window = {
    BikeBattle: { create() { return { riders: [{ hp: 100 }, { hp: 100 }], turn: 0, move: 65, shot: null, winner: null }; }, move() { return true; } },
    addEventListener(name, fn) { handlers[name] = fn; }
  };
  class Element { closest() { return null; } }
  vm.runInNewContext(code, { window, document, Element, requestAnimationFrame() {} });
  assert.equal(typeof handlers.keydown, 'function');
  for (const tag of ['button', 'input', 'select', 'a', 'textarea']) {
    let prevented = false;
    handlers.keydown({
      key: 'ArrowRight', repeat: false,
      target: Object.assign(new Element(), { closest(selector) { assert.match(selector, /button/); return { tag }; } }),
      preventDefault() { prevented = true; }
    });
    assert.equal(prevented, false, tag + ' should keep native keyboard behavior');
  }
  let prevented = false;
  handlers.keydown({
    key: 'ArrowRight', repeat: false,
    target: new Element(),
    preventDefault() { prevented = true; }
  });
  assert.equal(prevented, true, 'gameplay shortcut should still work outside controls');
});
test('Bike Battle pause prevents motion and returns control on resume',()=>{
 const {JSDOM}=require('jsdom');
 const root=path.join(__dirname,'../bike-battle');
 const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'),{url:'https://www.bicipark.com/bike-battle/',runScripts:'outside-only'});
 try{
  const w=dom.window,grad={addColorStop(){}},ctx=new Proxy({createLinearGradient(){return grad}},{get(o,k){return k in o?o[k]:()=>{}},set(o,k,v){o[k]=v;return true}});
  w.HTMLCanvasElement.prototype.getContext=()=>ctx;
  let frame;w.requestAnimationFrame=fn=>{frame=fn;return 1};
  w.eval(fs.readFileSync(path.join(root,'engine.js'),'utf8'));w.eval(fs.readFileSync(path.join(root,'game.js'),'utf8'));
  const $=id=>w.document.getElementById(id);
  $('fire').click();frame(0);frame(30);w.dispatchEvent(new w.Event('blur'));assert.equal($('pause').getAttribute('aria-pressed'),'true');
  const text=$('hud').textContent;frame(2000);frame(4000);assert.equal($('hud').textContent,text);
  $('pause').click();assert.equal($('pause').getAttribute('aria-pressed'),'false');frame(4020);assert.notEqual($('hud').textContent,text);
 }finally{dom.window.close()}
});
