const {test}=require('node:test'),assert=require('node:assert/strict'),{news,predictionBatch}=require('../../assets/audit-p0.js');
const now=Date.parse('2026-12-18T03:00:00Z'), snap='2026-12-18T00:00:00Z', article=(title)=>({title,published_at:snap,freshness:'FRESH'});
test('unavailable, partial, stale, genuine empty and unknown news are distinct',()=>{
 assert.equal(news({},now).state,'UNAVAILABLE');
 assert.equal(news({generated_at:snap,items:[],sources:[{status:'OK'}]},now).state,'AVAILABLE');
 assert.equal(news({generated_at:snap,items:[],sources:[{status:'UNAVAILABLE'}]},now).state,'UNAVAILABLE');
 assert.equal(news({generated_at:snap,items:[],sources:[{status:'OK'},{status:'UNAVAILABLE'}]},now).state,'PARTIAL');
 assert.equal(news({generated_at:'2026-12-15',items:[],sources:[{status:'OK'}]},now).state,'STALE');
 assert.equal(news({generated_at:snap,items:[]},now).state,'UNKNOWN');
});
test('news filters freshness, deduplicates and never force fills',()=>{
 const items=[article('Bitcoin news - A'),article('Bitcoin news - B'),article('Ethereum update'),article('Stablecoin update'),article('Solana update'),{...article('BTC old'),published_at:'2026-12-15'}];
 assert.equal(news({items,generated_at:snap,sources:[{status:'OK'}]},now).matched.length,3);
});
test('generation must match on both published payloads, zero matches is valid',()=>{
 assert.equal(predictionBatch({},{}).consistent,false);assert.equal(predictionBatch({generation_id:'x'},{generation_id:'y'}).consistent,false);
 assert.deepEqual(predictionBatch({generation_id:'x'},{generation_id:'x',summary:{matched_events:0}}),{consistent:true,matched:0});
});
