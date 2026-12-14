// V52 • optional settings. Leave blank until confirmed.
const CLAIRE52={x:'ClaireLee_1010', ga:'G-STNZQX5QDK'};
(()=>{
const id=CLAIRE52.ga,ready=/^G-[A-Z0-9]+$/.test(id),key='claire.v52.',path=location.pathname.split('/').pop()||'index.html'
const get=k=>{try{return localStorage.getItem(key+k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(key+k,v);return true}catch{return false}}
const consent=()=>get('choice')===(ready?id:'demo')
const page=()=>{const h=location.hash.slice(1).replace(/^\//,'');return ['daily','market','events','saved','portfolio','rwa','journal','workbench','agent','trade-clarity','product-lab'].includes(h)?h:path.replace('.html','')}
function src(){try{let r=new URL(document.referrer);if(r.origin===location.origin)return 'internal';return ['linkedin.com','medium.com','x.com','t.co','google.com','github.com'].find(x=>r.hostname===x||r.hostname.endsWith('.'+x))||'other'}catch{return 'direct'}}
let active=false
function enable(){
 if(!ready||active)return
 active=true
 window.dataLayer=window.dataLayer||[]
 window.gtag=function(){dataLayer.push(arguments)}
 gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
 gtag('js',new Date())
 gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false})
 const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(script)
}
function log(event,label){
 if(!consent()||path==='flow.html')return
 if(ready){enable();gtag('event',event,{screen_key:page(),step_name:label,page_location:location.origin+location.pathname+'#'+page(),page_title:page()});return}
 try{
 let data=JSON.parse(get('visits')||'[]'),last=data.at(-1),now=Date.now()
 if(!last||now-last.time>=1800000){last={source:src(),steps:[],time:now};data.push(last)}
 last.time=now;last.steps.push([event,label]);last.steps=last.steps.slice(-300);set('visits',JSON.stringify(data.slice(-50)))
 }catch{}
}
window.claireTrack=log
const view=()=>log('page_view',page())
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
 const text=ready?(en()?'With permission, Google Analytics receives page views, quiz milestones and social link clicks. It may use cookies. You can stop future tracking here.':'同意後才載入 Google Analytics，傳送瀏覽頁面、答題進度與社群連結點擊，可能使用 Cookie。可隨時在此停止後續傳送。'):(en()?'Optional local demo. This browser saves the last 50 visits, including page names, actions and source categories. Nothing is sent. Turning it off clears the demo.':'本機示範僅在這個瀏覽器保留最近 50 次造訪的頁名、操作與來源分類，不對外傳送。關閉示範將清除紀錄。')
 d.innerHTML='<form method="dialog"><b>'+(en()?'Usage settings':'使用統計設定')+' · '+(consent()?'ON':'OFF')+'</b><p>'+text+'</p><button value="yes">'+(en()?'Allow':'同意啟用')+'</button> <button value="no">'+(en()?'Turn off':'不同意／關閉')+'</button> <button value="cancel">'+(en()?'Cancel':'取消')+'</button></form>'
 d.querySelectorAll('button').forEach(b=>b.style.cssText='padding:10px;border:0;border-radius:9px;background:#e5dcff;color:#20123d;font-size:14px;cursor:pointer')
 d.onclose=()=>{const v=d.returnValue;d.remove();if(!['yes','no'].includes(v))return
 if(!set('choice',v==='yes'?(ready?id:'demo'):'no')){alert('Storage unavailable / 無法儲存設定');return}
 if(v==='no'){localStorage.removeItem(key+'visits');if(ready)window['ga-disable-'+id]=true}
 if(v==='yes'&&path!=='flow.html'){view();return}location.reload()}
 document.body.append(d);d.showModal()
}
window.claireSettings=settings
addEventListener('storage',e=>{if((e.key===key+'choice'||!e.key)&&active&&!consent())location.reload()})
function init(){
 view()
 const button=document.createElement('button');button.textContent='統計設定 · Privacy';button.style.cssText='display:block;margin:16px auto;padding:8px 14px;border-radius:30px;color:#4c4190;background:#f2efff;border:1px solid #c8bff7;cursor:pointer;font:13px system-ui';button.onclick=settings;document.body.append(button)
 if(!consent()&&get('choice')!=='no'&&ready&&path!=='flow.html')settings()
 if(path==='play.html'||path==='school.html'){
 function sync(){const nav=document.querySelector('.w3-main .w3-links');if(nav&&!nav.querySelector('[data-author]')){const link=document.createElement('a');link.dataset.author='1';link.href='author.html';link.textContent=nav.textContent.includes('More')?'Author':'作者';nav.append(link)}}
 sync();new MutationObserver(sync).observe(document.body,{subtree:true,childList:true})
 }
}
document.addEventListener('DOMContentLoaded',init)
})()
