/* AUDIT-001: pure, testable data status and evidence policy. */
(function(root, factory){const api=factory(); if(typeof module==='object'&&module.exports)module.exports=api;else root.AuditP0=api;})(globalThis,()=>{
 const day=86400000, fresh=(v,now)=>{const age=now-Date.parse(v);return Number.isFinite(age)&&age>=0&&age<=day};
 function news(feed,now=Date.now()){
  const sources=Array.isArray(feed?.sources)?feed.sources:[],items=Array.isArray(feed?.items)?feed.items:null,
  ok=sources.filter(s=>s.status==='OK').length, failed=sources.filter(s=>s.status!=='OK').length;
  const state=!items?'UNAVAILABLE':!fresh(feed.generated_at,now)?'STALE':(!sources.length?'UNKNOWN':ok===0?'UNAVAILABLE':failed?'PARTIAL':'AVAILABLE');
  const seen=new Set(), matched=(items||[]).filter(x=>x.freshness==='FRESH'&&fresh(x.published_at,now)&&typeof x.title==='string'&&/bitcoin|ethereum|web3|crypto|blockchain|tokeniz|stablecoin|solana|FOMC|Fed(?:eral Reserve)?.{0,28}(?:interest rate|rate cut|rate hike)|比特幣|區塊鏈|穩定幣|加密貨幣|以太幣|聯準會/i.test(x.title)).sort((a,b)=>Date.parse(b.published_at)-Date.parse(a.published_at)).filter(x=>{const key=x.title.split(' - ')[0].toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');if(!key||seen.has(key))return false;seen.add(key);return true}).slice(0,3);
  return {state,ok,failed,total:sources.length,errors:Array.isArray(feed?.errors)?feed.errors.length:0,matched};
 }
 function predictionBatch(topic,dashboard){
  const a=topic?.generation_id,b=dashboard?.generation_id;
  return {consistent:typeof a==='string'&&a.length>0&&a===b,matched:dashboard?.summary?.matched_events??null};
 }
 return {news,predictionBatch,fresh};
});
