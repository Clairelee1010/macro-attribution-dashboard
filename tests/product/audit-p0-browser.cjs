const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const base=process.env.FIELDWORK_URL||'http://127.0.0.1:8000/';
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
 for(const width of [320,375,768,1280]){
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{try{localStorage.setItem('claire.v52.choice','no')}catch{}});
  await p.goto(base); await p.locator('#stops a').first().waitFor();assert.equal(await p.locator('#stops a').count(),5);
  await p.locator('#start55').click();await p.locator('#guide55 a').first().click();await p.getByRole('button',{name:/現在比目標低了/}).click();await p.getByText('答對了！建材 +2',{exact:false}).waitFor();await p.getByRole('button',{name:/風車 · 2/}).click();assert.match(await p.locator('#yard').innerText(),/建材 0/);
  for(const route of ['explore.html#daily','explore.html#market','explore.html#events','explore.html#saved','explore.html#rwa','explore.html#news','explore.html#web3']){
   await p.goto(base+route);let no=p.getByRole('button',{name:'不同意／關閉'});if(await no.isVisible())await no.click();
   await p.locator('main article').first().waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+width+' '+route);
   if(route.endsWith('#daily'))assert.match(await p.locator('main').innerText(),/成功來源/);
   if(route.endsWith('#news'))assert.ok(await p.locator('#v57').isVisible());
   if(route.endsWith('#web3'))assert.ok(await p.locator('#v58').isVisible());
   if(route.endsWith('#events'))assert.match(await p.locator('main').innerText(),/跨平台資料批次尚未驗證|目前沒有經嚴格條件|已確認可比合約/);
  }
  assert.deepEqual(errors,[]); console.log('PASS P0 current routes and island '+width);await ctx.close();
 }
 const ctx=await browser.newContext({viewport:{width:1280,height:900}}),p=await ctx.newPage();
 await p.goto(base);await p.waitForFunction(()=>document.querySelector('#loading').hidden);const status=await p.locator('#status').innerText();console.log('3D:',status);await p.locator('#still').click();assert.equal(await p.locator('#stops a').count(),5);
 await ctx.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
