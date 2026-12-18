(()=>{
const $=x=>document.querySelector(x),get=k=>{try{return localStorage.getItem(k)}catch{}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
let en=get('claire.site.language')==='en',lang=(a,b)=>en?b:a,stage=$('#stage'),info=$('#info'),mode='',focus=-1,paused=false,city,busy=false,fail=false,failureReason="",quotes={},timer
const stops=[
['市場行情','Prices','explore.html#market','比特幣塔上的線圖是裝飾。進入行情頁，找出 BTC 的報價時間。','The tower chart is decorative. Check when BTC was last quoted.'],
['事件預測','Predictions','explore.html#events','到預測站先選答案，再看看市場怎麼定價。','Pick an answer before revealing the market price.'],
['我的關注','Watchlist','explore.html#saved','以太坊水晶標記你的觀察站。在行情頁按星號，就能收藏資產。','The Ethereum crystal marks your watchlist. Star an asset under Prices.'],
['代幣化資產','Tokenization','explore.html#rwa','穿過光橋，看看價格相近的資產，持有人權利有何不同。','Cross the bridge to compare price exposure and ownership rights.'],
['Web3 學堂','Web3 School','school.html','跟著 Robi 打包第一個區塊，或前往群島完成建設任務。','Pack your first block with Robi or build your islands.']]
const buttons=stops.map((s,i)=>{const b=document.createElement('a');b.className='spot';b.style.setProperty('--n',i);b.href=s[2];b.onclick=e=>{if(city&&mode!=='still'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();select(i,false)}};$('#stops').append(b);return b})
function update(){
 document.documentElement.lang=en?'en':'zh-Hant'
 document.querySelectorAll('[data-en]').forEach(el=>{el.dataset.zh||=el.textContent;el.textContent=lang(el.dataset.zh,el.dataset.en)})
 $('#lang').textContent=lang('EN','中文')
 for(let k of ['free','flight','still'])$('#'+k).setAttribute('aria-pressed',mode===k)
 buttons.forEach((b,i)=>{b.innerHTML='<small>0'+(i+1)+'</small>'+stops[i][+en];b.classList.toggle('active',i===focus)})
 info.hidden=focus<0;stage.classList.toggle('focus',focus>=0)
 if(focus>=0){const s=stops[focus];$('#info strong').textContent='0'+(focus+1)+' / '+s[+en];$('#info p').textContent=s[3+Number(en)];$('#info a').textContent=lang('進入街區 →','Open district →');$('#info a').href=s[2]}
 $('#tour').textContent=mode==='flight'?lang('結束導覽','End tour'):lang('✈　城市飛行導覽','✈　City flight')
 $('#pause').textContent=paused?lang('▷　繼續','▷　Resume'):lang('Ⅱ　暫停','Ⅱ　Pause')
 $('#status').dataset.failureReason=failureReason;$('#status').textContent=fail?lang('3D 無法載入，已切換為靜態模式','3D unavailable · Static mode'):mode==='still'?lang('靜態模式 · 點選街區直接進入','Static · Open any district'):lang('點選建築或路標探索 · 城市圖表為示意','Select a building or marker · Decorative city charts')
 document.body.classList.toggle('stop',paused||mode==='still')
 paint()
}
function paint(){
 $('#quotes').replaceChildren();$('dialog div').replaceChildren()
 for(let k of ['BTC','ETH','SOL','USDT','USDC']){
 const a=document.createElement('a'),p=document.createElement('p'),q=quotes[k]||{},d=q.change_pct,age=Date.now()-Date.parse(q.observed_at),old=!(age>=0&&age<=86400000),ok=Number.isFinite(q.value)
 a.href='explore.html#market';a.innerHTML='<b>'+k+'</b><span>'+(ok?'$'+q.value.toLocaleString('en-US',{maximumFractionDigits:k.startsWith('USD')?4:2}):'—')+'</span><small class="'+(old||d<0?'down':'')+'">'+(!ok?'—':old?lang('舊快照','Older'):Number.isFinite(d)?(d>0?'+':'')+d.toFixed(2)+'%':'—')+'</small>'
 p.textContent=a.title=k+' · '+(q.source||'—')+' · '+(Number.isFinite(age)?new Date(q.observed_at).toLocaleString(en?'en-GB':'zh-TW',{timeZone:'Asia/Taipei'})+' Taipei':'—')
 $('#quotes').append(a);$('dialog div').append(p)
 }}
async function refresh(){const [m,w]=await Promise.all(['live_market_data.json','data/integration/multi_asset_watchlist.json'].map(async u=>{try{return await (await fetch(u,{cache:'no-cache',signal:AbortSignal.timeout(9000)})).json()}catch{return {}}}));if(window.ClaireMarket){quotes=ClaireMarket.resolve(m,w);if(!m?.metrics?.BTC)delete quotes.BTC;if(!m?.metrics?.ETH)delete quotes.ETH;paint()}}
$('#refresh').onclick=refresh;$('#sources').onclick=()=>$('dialog').showModal()
$('#lang').onclick=()=>{en=!en;if(window.Web3Nav)Web3Nav.write(en?'en':'zh');else save('claire.site.language',en?'en':'zh');update()}
document.addEventListener('click',e=>document.querySelectorAll('details').forEach(d=>{if(d!==e.target.closest('summary')?.parentElement)d.open=false}))
function schedule(){clearTimeout(timer);if(mode==='flight'&&!paused&&!document.hidden&&city)timer=setTimeout(()=>focus===4?setMode('free'):select(focus+1,true),8500)}
function select(i,auto){mode=auto?'flight':'free';focus=i;city?.focus(i);if(i>=0)window.claireTrack?.('district_view','district_'+(i+1));update();schedule()}
function fallback(reason='INITIALIZATION_FAILED'){fail=true;failureReason=reason;stage.dataset.cityFailure=reason;city?.pause(true);city=null;setMode('still')}
function setMode(k){
 mode=k;focus=k==='flight'?0:-1;clearTimeout(timer)
 stage.classList.toggle('still',k==='still');$('#loading').hidden=k==='still'||!!city
 buttons.forEach(b=>{b.style.left=b.style.top='';b.hidden=false})
 if(k==='still'){city?.pause(true);update();return}
 if(fail){fail=false;failureReason='';delete stage.dataset.cityFailure}
 if(!city&&!busy){
 busy=true;
 const start=()=>{busy=false;if(mode==='still')return;try{city=window.createCity($('#view'),buttons,i=>select(i,false));if(!city)throw Error('City initialization returned no instance');fail=false;failureReason='';delete stage.dataset.cityFailure;setMode(mode)}catch(err){console.warn('City initialization unavailable',err);fallback('WEBGL_INITIALIZATION_FAILED')}};
 if(typeof window.createCity==='function')start();else{const s=document.createElement('script');s.src='city53.js';s.onerror=()=>{busy=false;s.remove();fallback('SCRIPT_LOAD_FAILED')};s.onload=start;document.head.append(s)}
 }
 if(city){city.pause(paused||document.hidden);select(focus,k==='flight')}
 update()
}
for(let k of ['free','flight','still'])$('#'+k).onclick=()=>{save('city53.static',k==='still'?'yes':'no');setMode(k)}
$('#tour').onclick=()=>setMode(mode==='flight'?'free':'flight')
$('#close').onclick=()=>setMode('free')
$('#prev').onclick=()=>select((focus+4)%5,mode==='flight')
$('#next').onclick=()=>focus===4?setMode('free'):select(focus+1,mode==='flight')
$('#pause').onclick=()=>{paused=!paused;city?.pause(paused);update();schedule()}
document.addEventListener('visibilitychange',()=>{city?.pause(document.hidden||mode==='still'||paused);schedule()})
addEventListener('keydown',e=>{if(e.key==='Escape'&&focus>=0)setMode('free')})
$('#view').addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('WEBGL_CONTEXT_LOST')});
setMode((get('city53.static')|| (matchMedia('(prefers-reduced-motion: reduce)').matches?'yes':'no'))==='yes'?'still':'free')
refresh();setInterval(()=>{if(!document.hidden)refresh()},300000)
})()
