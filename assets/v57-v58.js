/* V57/V58: read-only evidence views. Never infer truth from a headline or missing data. */
(function(root){
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const safe=u=>{try{const x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password?x.href:null}catch{return null}};
const link=(u,label)=>safe(u)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(safe(u))+'">'+esc(label)+' ↗</a>':'';
const age=(date,now=Date.now())=>{const a=now-Date.parse(date);return Number.isFinite(a)&&a>=0?a:Infinity};
function news(report,en,query='',topic='all'){
 const t=(a,b)=>en?b:a, stamp=v=>Number.isFinite(Date.parse(v))?new Date(v).toLocaleString(en?'en-GB':'zh-TW',{timeZone:'Asia/Taipei'}):'—';
 const groups=Array.isArray(report?.groups)?report.groups:[], sources=Array.isArray(report?.sources)?report.sources:[], ok=sources.filter(s=>s.status==='OK').length;
 const topics=[...new Set(groups.flatMap(g=>g.topics||[]))].sort();
 const states={not_requested:t('未啟用 AI','AI not enabled'),not_configured:t('未設定金鑰','API key not configured'),failed:t('AI 失敗；保留原始證據','AI failed; original evidence retained'),no_evidence:t('無可分析證據','No evidence'),drafts_available:t('AI 草稿已產生，未經人工驗證','AI drafts available; not verified')};
 const filtered=groups.filter(g=>(topic==='all'||g.topics?.includes(topic))&&[g.headline,...(g.evidence||[]).map(e=>e.publisher)].join(' ').toLowerCase().includes(query.toLowerCase()));
 function card(g){
  const refs=(g.evidence||[]).map(e=>'<li><b>'+esc(e.publisher)+'</b> · '+stamp(e.published_at)+' · '+({official_domain:t('官方網域（非內容證實）','Official domain (not claim verification)'),aggregator:t('轉載入口，原文待核對','Aggregator; original pending'),other_domain:t('其他來源，待核對','Other domain; pending')}[e.source_kind]||t('來源待核對','Source pending'))+'<p>'+esc(e.title)+' '+link(e.url,t('查閱來源','Open source'))+' <small>'+esc(e.id)+'</small></p></li>').join('');
  const related=(g.related||[]).map(id=>groups.find(x=>x.id===id)).filter(Boolean).map(h=>'<li>'+esc(h.headline)+' '+link(h.evidence?.[0]?.url,t('比對來源','Compare source'))+'</li>').join('');
  const draft=g.ai_draft;
  return '<article><span class="tag">'+t('標題證據 · 未查證','Headline evidence · unverified')+'</span><h2>'+esc(g.headline)+'</h2><p class="hint">'+esc((g.topics||[]).join(' · '))+' · '+(g.evidence||[]).length+' '+t('來源連結','source links')+'</p>'+
   (draft?'<p><b>'+t('AI 摘要草稿','AI summary draft')+'</b> '+esc(en?draft.summary_en:draft.summary_zh)+'</p><p><b>'+t('AI 反證問題','AI disconfirmation question')+'</b> '+esc(en?draft.check_en:draft.check_zh)+'</p><small>'+t('引用（僅標題）','References (headlines only)')+' '+esc(draft.evidence_ids.join(', '))+'</small>':'<p>'+t('摘要依原始標題顯示，不延伸未證實內容。','Headline only; no unsupported interpretation.')+'</p>')+
   '<details><summary>'+t('來源明細與相關報導','Evidence and related coverage')+'</summary><ul>'+refs+'</ul><h3>'+t('相關報導（非交叉證實）','Related coverage (not corroboration)')+'</h3>'+(related?'<ul>'+related+'</ul>':'<p>'+t('未找到相似報導，不代表事件不存在。','No similar headline found; this does not disprove the event.')+'</p>')+'</details>'+
   '<p><b>'+t('反證查找','Seek counterevidence')+'</b> '+t('核對原始公告、日期、數字、是否有更正或否認。','Check the original announcement, date, figures, corrections and denials.')+' '+link('https://www.google.com/search?q='+encodeURIComponent(g.headline+' correction denial official'),t('查找更正／否認','Search corrections / denials'))+'</p></article>';
 }
 return '<section id="v57"><article><p>'+t('來源快照','Feed snapshot')+' · '+stamp(report?.feed_generated_at)+' · '+t('成功來源','Sources OK')+' '+ok+'/'+sources.length+' · '+t('AI 狀態','AI status')+' '+(states[report?.ai_status]||t('未知','Unknown'))+'</p><p>'+t('收集錯誤','Provider errors')+' '+esc(report?.provider_errors??'—')+' · <a href="data/v57/source_feed.json">'+t('原始新聞快照 JSON','Raw feed JSON')+'</a></p>'+
 '<details><summary>'+t('收集來源狀態','Collection source status')+'</summary><ul>'+sources.map(x=>'<li>'+esc(x.source||x.provider||'—')+' · '+esc(x.status||'UNKNOWN')+'</li>').join('')+'</ul></details>'+
 (age(report?.feed_generated_at)>86400000?'<p class="warn">'+t('歷史或缺少時間的新聞快照，不是今日消息。','Historical or undated snapshot; not today’s news.')+'</p>':'')+
 (!sources.length||ok<sources.length?'<p class="warn">'+t('來源覆蓋不完整，不能判定新聞不存在。','Incomplete coverage; absence of news is not established.')+'</p>':'')+
 '<p>'+t('依標題／網址去重，保留來源連結。未讀取全文，相關報導不代表獨立查證；AI 不會決定真偽。','Deduplicated by title/URL; original links retained. No full-text verification; related coverage is not independent confirmation.')+'</p><div class="row research-filter"><label>'+t('搜尋標題／來源','Search headline / publisher')+' <input id="v57-query" type="search" value="'+esc(query)+'"></label><label>'+t('主題','Topic')+' <select id="v57-topic"><option value="all">'+t('全部','All')+'</option>'+topics.map(x=>'<option '+(x===topic?'selected ':'')+'value="'+esc(x)+'">'+esc(x)+'</option>').join('')+'</select></label><button id="v57-filter">'+t('篩選','Filter')+'</button></div><p role="status">'+filtered.length+' / '+groups.length+' '+t('新聞群組','headline groups')+'</p></article>'+
 (filtered.map(card).join('')||'<article>'+t('沒有符合條件的證據；請確認來源狀態或調整篩選。','No matching evidence; check source status or change filters.')+'</article>')+'</section>';
}
function web3(report,en){
 const t=(a,b)=>en?b:a,stamp=v=>Number.isFinite(Date.parse(v))?new Date(v).toLocaleString(en?'en-GB':'zh-TW',{timeZone:'Asia/Taipei'}):'—';
 const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v.toLocaleString(en?'en-US':'zh-TW',{maximumFractionDigits:2}):'—';
 const names={stablecoin_assets:t('USDT / USDC 流通量與價格','USDT / USDC supply and price'),stablecoins:t('美元掛鉤穩定幣流通價值','USD-pegged stablecoin circulation value'),defi:t('DeFi 鎖倉價值（TVL）','DeFi total value locked (TVL)'),onchain:t('Ethereum 已確認最終區塊','Ethereum finalized block')};
 const status={ok:t('成功取得','Retrieved'),partial:t('部分鏈資料缺漏','Partial chain coverage'),cached:t('更新失敗 · 上次快照','Refresh failed · cached snapshot'),unavailable:t('來源無法取得','Source unavailable')};
 return '<section id="v58"><article><p>'+t('定期資料快照，非即時行情。DeFiLlama 為第三方彙整，RPC 為單區塊讀取；不做投資建議。','Scheduled snapshots, not live quotes. DeFiLlama aggregates data; RPC reads one block. Not investment advice.')+'</p></article>'+
 Object.entries(names).map(([k,name])=>{
  const d=report?.datasets?.[k]||{},rows=Array.isArray(d.rows)?d.rows:[], stale=age(d.retrieved_at)>86400000;
  let table='';
  if(k==='onchain')table=rows.map(r=>'<p>'+t('區塊','Block')+' #'+num(r.block_number)+' · '+stamp(r.block_time)+' '+link('https://etherscan.io/block/'+encodeURIComponent(r.block_number),t('區塊瀏覽器','Block explorer'))+'</p><p>'+t('本區塊交易筆數','Transactions in this block')+' '+num(r.transactions)+' · Gas '+num(r.gas_used)+' / '+num(r.gas_limit)+'</p><small class="hash">'+esc(r.block_hash)+'</small>').join('');
  else if(k==='stablecoin_assets')table='<table><thead><tr><th>'+t('資產','Asset')+'</th><th>'+t('流通量（枚）','Supply (tokens)')+'</th><th>'+t('價格（USD）','Price (USD)')+'</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.symbol)+'</td><td>'+num(r.supply)+'</td><td>'+ (typeof r.price_usd==='number'?r.price_usd.toLocaleString('en-US',{maximumFractionDigits:6}):'—')+'</td></tr>').join('')+'</tbody></table>';
  else table='<table><thead><tr><th>'+t('區塊鏈','Chain')+'</th><th>'+t('金額（USD）','Value (USD)')+'</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.chain)+'</td><td>$'+num(r.value)+'</td></tr>').join('')+'</tbody></table>';
  return '<article><h2>'+name+'</h2><p role="status" class="'+(d.status!=='ok'||stale?'warn':'hint')+'">'+(status[d.status]||t('尚未取得','Not retrieved'))+' · '+(stale?t('過期／時間未知','Stale / time unknown')+' · ':'')+t('取得時間','Retrieved')+' '+stamp(d.retrieved_at)+'</p><p>'+link(d.source||({stablecoin_assets:'https://stablecoins.llama.fi/stablecoins?includePrices=true',stablecoins:'https://stablecoins.llama.fi/stablecoinchains',defi:'https://api.llama.fi/v2/chains',onchain:'https://ethereum.publicnode.com/'}[k]),t('資料來源','Data source'))+'</p>'+
  (rows.length?table:'<p>'+t('無有效資料，未填入 0 或示範數字。','No valid data; no zero or mock values substituted.')+'</p>')+
  '<p class="hint">'+(k==='onchain'?t('單一 finalized 區塊，不代表每日交易量或活躍地址。','One finalized block; not daily volume or active addresses.'):k==='stablecoin_assets'?t('流通量是代幣枚數，價格缺值不以 1 美元填補。','Supply is token count; missing prices are not replaced with $1.'):t('僅列六條目標鏈中可取得的項目，不加總為全球規模；時間為 API 取得時間。','Only available rows among six target chains; not a global total. Timestamp is retrieval time.'))+'</p></article>';
 }).join('')+'</section>';
}
root.V57V58={news,web3,age};
})(globalThis);
