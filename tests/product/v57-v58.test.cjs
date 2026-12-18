const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),tick=()=>new Promise(r=>setTimeout(r,25));
test('V57/V58 real routes render, filter, switch language and distinguish missing from zero',async t=>{
 const d=new JSDOM(read('explore.html'),{url:'https://example.test/repo/explore.html#news',runScripts:'outside-only'}),w=d.window;t.after(()=>w.close());w.scrollTo=()=>{};
 const now=new Date().toISOString();
 const fixtures={news_research:{feed_generated_at:now,sources:[{status:'OK'},{status:'UNAVAILABLE'}],ai_status:'not_requested',groups:[{id:'a',headline:'<img src=x onerror=alert(1)> Bitcoin',topics:['DEFI'],evidence:[{id:'a-1',publisher:'Test',url:'https://example.test/article',source_kind:'aggregator',title:'Test',published_at:now}],related:[]},{id:'b',headline:'Other story',topics:['OTHER'],evidence:[],related:[]}]},web3_real_data:{datasets:{defi:{status:'ok',retrieved_at:now,rows:[{chain:'Base',value:0}]},stablecoin_assets:{status:'partial',retrieved_at:now,rows:[{symbol:'USDT',supply:10,price_usd:null}]},stablecoins:{status:'unavailable',rows:[]}}}};
 w.fetch=async url=>({ok:true,json:async()=>fixtures[url.split('/').pop().replace('.json','')]||{}});
 for(const f of ['assets/market-snapshot.js','assets/audit-p0.js','assets/v57-v58.js'])w.eval(read(f));
 for(const s of w.document.scripts)if(s.textContent.includes('function daily()'))w.eval(s.textContent);
 await tick();const main=w.document.querySelector('main');assert.match(main.textContent,/2 \/ 2/);assert.match(main.textContent,/來源覆蓋不完整/);assert.equal(main.querySelector('img'),null);
 w.document.querySelector('#v57-query').value='bitcoin';w.document.querySelector('#v57-filter').click();assert.match(main.textContent,/1 \/ 2/);assert.doesNotMatch(main.textContent,/Other story/);
 w.location.hash='web3';await tick();assert.match(main.textContent,/無有效資料/);assert.match(main.textContent,/\$0/);assert.match(main.textContent,/不以 1 美元填補/);
 w.document.querySelector('#lang').click();assert.match(main.textContent,/No valid data/);assert.match(main.textContent,/missing prices/);
});
