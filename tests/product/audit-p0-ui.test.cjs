const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),tick=()=>new Promise(r=>setTimeout(r,25));
function open(t,file,url){const d=new JSDOM(read(file),{url:'https://example.test/repo/'+url,runScripts:'outside-only',pretendToBeVisual:true});const w=d.window;t.after(()=>w.close());w.matchMedia=()=>({matches:false});w.scrollTo=()=>{};w.fetch=async()=>({ok:true,json:async()=>({})});return w}
test('city script failure leaves five live navigation links and explicit diagnostic, retry can initialize',async t=>{
 const w=open(t,'index.html','');w.eval(read('assets/market-snapshot.js'));w.eval(read('hub53.js'));
 const script=[...w.document.scripts].find(s=>s.getAttribute('src')==='city53.js');assert.ok(script);script.onerror();
 assert.equal(w.document.querySelector('#stage').dataset.cityFailure,'SCRIPT_LOAD_FAILED');
 assert.equal(w.document.querySelector('#still').getAttribute('aria-pressed'),'true');
 assert.equal(w.document.querySelectorAll('#stops a[href]').length,5);
 w.createCity=()=>({focus(){},pause(){}});w.document.querySelector('#free').click();
 assert.equal(w.document.querySelector('#free').getAttribute('aria-pressed'),'true');
 assert.equal(w.document.querySelector('#stage').dataset.cityFailure,undefined);
 w.document.querySelector('#view').dispatchEvent(new w.Event('webglcontextlost',{cancelable:true}));
 assert.equal(w.document.querySelector('#stage').dataset.cityFailure,'WEBGL_CONTEXT_LOST');await tick();
});
test('explore real markup reports partial sources not market absence and detects old P02 generation',async t=>{
 const w=open(t,'explore.html','explore.html#daily');let now=new Date().toISOString();
 w.fetch=async url=>({ok:true,json:async()=>url.includes('market_intelligence_feed')?{generated_at:now,items:[],sources:[{status:'OK'},{status:'UNAVAILABLE'}],errors:[{}]}:{}});
 w.eval(read('assets/market-snapshot.js'));w.eval(read('assets/audit-p0.js'));
 for(const s of w.document.scripts)if(s.textContent.includes('function daily()'))w.eval(s.textContent);
 await tick();assert.match(w.document.querySelector('main').textContent,/部分新聞來源無法取得/);
 assert.doesNotMatch(w.document.querySelector('main').textContent,/近 24 小時沒有符合條件的新消息/);
 w.location.hash='events';await tick();assert.match(w.document.querySelector('main').textContent,/跨平台資料批次尚未驗證/);
});
