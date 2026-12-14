/* Shared rider and garage profile. No network or personal data. */
(function(root,factory){const p=factory();if(typeof module==='object'&&module.exports)module.exports=p;else root.PedalProfile=p})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const KEY='bicipark.pedal-estellar.profile.v2';
const SKINS=['#edbc95','#b87851','#71442f','#f3d9b8'],HAIRS=['#d9b555','#493224','#231c29','#bb6338'],JACKETS=['#39c0b3','#e9897d','#779cf2','#e1b658'],BIKES=['#ffc978','#a5efcb','#cf9cf8','#88c9ff'];
const options={body:['femeni','masculi'],skin:SKINS,hair:HAIRS,length:['curt','llarg'],jacket:JACKETS,bike:BIKES};
const defaults={body:'masculi',skin:SKINS[0],hair:HAIRS[0],length:'curt',jacket:JACKETS[0],bike:BIKES[0],credits:0,flight:0,speed:0};
function normalize(p={}){p=p&&typeof p==='object'?p:{};const out={...defaults};for(const [k,v] of Object.entries(options))if(v.includes(p[k]))out[k]=p[k];for(const k of ['credits','flight','speed']){let n=Number(p[k]);if(Number.isFinite(n))out[k]=Math.max(0,Math.min(k==='credits'?99999:2,Math.floor(n)))}return out}
function read(storage){try{return normalize(JSON.parse(storage?.getItem(KEY)||'{}'))}catch{return normalize()}}
function save(storage,p){const q=normalize(p);try{storage?.setItem(KEY,JSON.stringify(q))}catch{}return q}
function cost(p,k){return ['flight','speed'].includes(k)&&p[k]<2?(p[k]+1)*60:null}
function upgrade(p,k){const price=cost(p,k);if(price===null||p.credits<price)return false;p[k]++;p.credits-=price;return true}
return {KEY,options,defaults,normalize,read,save,cost,upgrade};
});
