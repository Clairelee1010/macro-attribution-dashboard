// V52 • optional settings. Leave blank until confirmed.
const CLAIRE52={x:'ClaireLee_1010', ga:'G-STNZQX5QDK'};
(()=>{if(window.frameElement)return;
const id=CLAIRE52.ga,ready=/^G-[A-Z0-9]+$/.test(id),key='claire.v52.',path=location.pathname.split('/').pop()||'index.html'
const get=k=>{try{return localStorage.getItem(key+k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(key+k,v);return true}catch{return false}}
const consent=()=>get('choice')===(ready?id:'demo')
const page=()=>{const h=location.hash.slice(1).replace(/^\//,'');return ['daily','market','events','saved','rwa','workbench','agent','trade-clarity','product-lab'].includes(h)?h:path.replace('.html','')}
function src(){try{let r=new URL(document.referrer);if(r.origin===location.origin)return 'internal';return ['linkedin.com','medium.com','x.com','t.co','google.com','github.com'].find(x=>r.hostname===x||r.hostname.endsWith('.'+x))||'other'}catch{return 'direct'}}
// Only documented, non-personal campaign values can be forwarded.
const params=new URLSearchParams(location.search),src55=params.get('utm_source'),
  medium=params.get('utm_medium'),campaign=params.get('utm_campaign'),
  clean=new URLSearchParams(),entryKey='claire.v55.funnel',ttl=1800000
if(['x','medium','linkedin'].includes(src55)){
 clean.set('utm_source',src55)
 clean.set('utm_medium',['social','organic_social','referral','article'].includes(medium)?medium:'social')
 if(['web3_launch','stable_quiz','city_tour','island_school'].includes(campaign))clean.set('utm_campaign',campaign)
 if(['video','card','bio','post','guide'].includes(params.get('utm_content')))clean.set('utm_content',params.get('utm_content'))
}
const safeUrl=()=>location.origin+location.pathname+(clean.size?'?'+clean:'')+'#'+page()
let cache
function clearVisit(){cache=null;try{sessionStorage.removeItem(entryKey)}catch{}}
function visit(){
 let v=cache
 try{v=JSON.parse(sessionStorage.getItem(entryKey))||cache}catch{}
 if(!v||Date.now()-v.at>=ttl||(clean.size&&v.query!==clean.toString()))v={query:clean.toString(),starts:[],finished:[]}
 cache=v;return v
}
function remember(v){v.at=Date.now();try{sessionStorage.setItem(entryKey,JSON.stringify(v))}catch{}}
function send(event,label,extra={}){
 const v=visit(),q=new URLSearchParams(v.query)
 const meta={entry_source:q.get('utm_source')||'untagged',entry_campaign:q.get('utm_campaign')||'none',...extra}
 if(event==='campaign_entry'){
  if(!clean.size||v.entered)return
  v.entered=true
  let status='unknown'
  try{status=(JSON.parse(localStorage.getItem('claire-islands-v1')||'{}').done||[]).includes(2)?'review':'new'}catch{}
  meta.stable_status=status
 }
 if(event==='lesson_start'||event==='lesson_complete'){
  const arr=event==='lesson_start'?v.starts:v.finished
  if(arr.includes(label))return
  arr.push(label);meta.lesson_id=label
 }
 remember(v)
 enable()
 gtag('event',event,{screen_key:page(),step_name:label,page_location:safeUrl(),page_title:page(),...meta})
}

let active=false
function enable(){
 if(!ready||active)return
 active=true
 window.dataLayer=window.dataLayer||[]
 window.gtag=function(){dataLayer.push(arguments)}
 gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
 gtag('js',new Date())
 gtag('config',id,{page_location:safeUrl(),send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false})
 const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(script)
}
function log(event,label,extra={}){
 if(!consent()||path==='flow.html')return
 if(ready){send(event,label,extra);return}
 try{
 let data=JSON.parse(get('visits')||'[]'),last=data.at(-1),now=Date.now()
 if(!last||now-last.time>=1800000){last={source:src(),steps:[],time:now};data.push(last)}
 last.time=now;last.steps.push([event,label]);last.steps=last.steps.slice(-300);set('visits',JSON.stringify(data.slice(-50)))
 }catch{}
}
window.claireTrack=log;window.claireAnalyticsEnabled=()=>ready&&consent()
const view=()=>{log('page_view',page());if(clean.size)log('campaign_entry',page())}
addEventListener('hashchange',view)
addEventListener('pageshow',e=>{if(e.persisted)view()})
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(!a)return
 const dest={'www.linkedin.com':'linkedin','medium.com':'medium','x.com':'x'}[a.hostname]
 if(dest)log('author_outbound',dest)
 else if(a.pathname.includes('chain-schoolhouse-play'))log('school_outbound','block_school')
 else if(a.pathname.endsWith('/author.html'))log('open_author','author')
},true)
const en=()=>document.documentElement.lang==='en'
function settings(){
 const d=document.createElement('dialog');d.style.cssText='max-width:min(420px,92vw);border:1px solid #9a88ff;border-radius:18px;background:#181337;color:white;font:16px/1.65 system-ui;padding:24px'
 const text=ready?(en()?'With permission, Google Analytics receives campaign sources, page views, quiz milestones, optional difficulty ratings, hint use and first answer correctness and social link clicks. It may use cookies. You can stop future tracking here.':'同意後才載入 Google Analytics，傳送推廣來源、瀏覽頁面、首次作答正誤、提示使用、選填的難易度、答題進度與社群連結點擊，可能使用 Cookie。可隨時在此停止後續傳送。'):(en()?'Optional local demo. This browser saves the last 50 visits, including page names, actions and source categories. Nothing is sent. Turning it off clears the demo.':'本機示範僅在這個瀏覽器保留最近 50 次造訪的頁名、操作與來源分類，不對外傳送。關閉示範將清除紀錄。')
 d.innerHTML='<form method="dialog"><b>'+(en()?'Usage settings':'使用統計設定')+' · '+(consent()?'ON':'OFF')+'</b><p>'+text+'</p><button value="yes">'+(en()?'Allow':'同意啟用')+'</button> <button value="no">'+(en()?'Turn off':'不同意／關閉')+'</button> <button value="cancel">'+(en()?'Cancel':'取消')+'</button></form>'
 d.querySelectorAll('button').forEach(b=>b.style.cssText='padding:10px;border:0;border-radius:9px;background:#e5dcff;color:#20123d;font-size:14px;cursor:pointer')
 d.onclose=()=>{const v=d.returnValue;d.remove();if(!['yes','no'].includes(v))return
 if(!set('choice',v==='yes'?(ready?id:'demo'):'no')){alert('Storage unavailable / 無法儲存設定');return}
 if(v==='no'){clearVisit();localStorage.removeItem(key+'visits');if(ready)window['ga-disable-'+id]=true}
 if(v==='yes'&&path!=='flow.html'){view();return}location.reload()}
 document.body.append(d);
 if(typeof d.showModal==='function'){try{d.showModal();return}catch{}}
 d.setAttribute('open','');d.setAttribute('role','dialog');d.setAttribute('aria-label',en()?'Usage settings':'統計設定');
 d.querySelector('form').addEventListener('submit',e=>{e.preventDefault();d.returnValue=e.submitter?.value||'cancel';d.onclose()})
}
window.claireSettings=settings
addEventListener('storage',e=>{if((e.key===key+'choice'||!e.key)&&!consent()){clearVisit();if(active)location.reload()}})
function init(){
 view()
 const button=document.createElement('button');button.textContent='統計設定 · Privacy';button.style.cssText='display:block;margin:16px auto;padding:8px 14px;border-radius:30px;color:#4c4190;background:#f2efff;border:1px solid #c8bff7;cursor:pointer;font:13px system-ui';button.onclick=settings;button.id='usage551';const localize=()=>button.textContent=en()?'Analytics settings':'統計設定';localize();new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});document.body.append(button)
 if(!['index.html','islands.html','pulse.html','school.html'].includes(path)&&!consent()&&get('choice')!=='no'&&ready&&path!=='flow.html')settings()
 if(path==='play.html'||path==='school.html'){
 function sync(){const nav=document.querySelector('.w3-main .w3-links');if(nav&&!nav.querySelector('[data-author],a[href$="author.html"]')){const link=document.createElement('a');link.dataset.author='1';link.href='author.html';link.textContent=nav.textContent.includes('More')?'Author':'作者';nav.append(link)}}
 sync();new MutationObserver(sync).observe(document.body,{subtree:true,childList:true})
 }
}
document.addEventListener('DOMContentLoaded',init)
})()
