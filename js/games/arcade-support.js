/* Shared, offline arcade features. Standard gamepad layout; local daily records only. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BiciArcade=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const ACTIONS=['left','right','up','down','main','secondary','rotate','discard','pause'];
const inactive=()=>Object.fromEntries(ACTIONS.map(k=>[k,false]));
function sample(pad,threshold=.36){const b=i=>!!pad?.buttons?.[i]?.pressed||Number(pad?.buttons?.[i]?.value)>.55,axis=i=>Number(pad?.axes?.[i])||0;
 return {left:b(14)||axis(0)<-threshold,right:b(15)||axis(0)>threshold,up:b(12)||axis(1)<-threshold,down:b(13)||axis(1)>threshold,main:b(0)||b(7),secondary:b(1)||b(6),rotate:b(2)||b(4),discard:b(3)||b(5),pause:b(9)}}
function createController(navigator){let previous=inactive(),index=null;
 return {poll(){let pad=null;try{const pads=Array.from(navigator?.getGamepads?.()||[]);pad=pads.find(p=>p?.connected!==false&&p?.index===index&&p?.mapping==='standard')||pads.find(p=>p&&p.connected!==false&&p.mapping==='standard')}catch{}
  const changed=pad?.index!==index;if(!pad){index=null;previous=inactive();return {connected:false,held:previous,pressed:inactive()}}const held=sample(pad),pressed=Object.fromEntries(ACTIONS.map(k=>[k,!changed&&held[k]&&!previous[k]]));index=pad.index;previous=held;return {connected:true,held,pressed}},reset(){index=null;previous=inactive()}}
}
function day(date=new Date()){const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,'0'),d=String(date.getDate()).padStart(2,'0');return y+'-'+m+'-'+d}
function dailySeed(id,date=day()){let h=2166136261;for(const c of String(date)+'|'+String(id)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
const KEY='bicipark.arcade.daily.v1';
function records(storage,date=day()){try{const d=JSON.parse(storage?.getItem(KEY)||'{}');return d.day===date&&d.scores&&typeof d.scores==='object'&&!Array.isArray(d.scores)?d.scores:{}}catch{return {}}}
function dailyBest(storage,id,date=day()){const n=records(storage,date)[id];return Number.isFinite(n)?Math.max(0,Math.floor(n)):0}
function dailySave(storage,id,score,date=day()){if(!Number.isFinite(score)||score<=dailyBest(storage,id,date))return false;const scores=records(storage,date);scores[id]=Math.floor(score);try{storage?.setItem(KEY,JSON.stringify({day:date,scores}));return true}catch{return false}}
function status(el,pad){if(!el)return;const msg=pad?.connected?'Comandament connectat · A acció · Start pausa':'Comandament compatible · connecta’l i prem un botó';if(el.textContent!==msg)el.textContent=msg}
return {ACTIONS,sample,createController,day,dailySeed,dailyBest,dailySave,status}
});
