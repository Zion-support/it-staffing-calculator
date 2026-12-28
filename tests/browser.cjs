const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const locales=require('../scripts/locales.json');
const origin='https://ziontechgroup.com';
const root=origin+'/it-staffing-calculator/';
const currencyNote={
  "en": "Enter monetary amounts in U.S. dollars (USD); the simulator does not convert currencies.",
  "pt-BR": "Informe valores monetários em dólares dos EUA (USD), não em reais (BRL); o simulador não converte moedas.",
  "es": "Introduce los importes monetarios en dólares estadounidenses (USD); el simulador no convierte divisas.",
  "fr": "Saisissez les montants en dollars américains (USD) ; le simulateur ne convertit pas les devises.",
  "de": "Geben Sie Geldbeträge in US-Dollar (USD) ein; der Simulator rechnet keine Währungen um."
};
const files=Object.fromEntries(Object.values(locales).map(x=>[root+x.file,fs.readFileSync(path.join(__dirname,'..',x.file||'index.html'),'utf8')]));
async function main(){
 const browser=await chromium.launch();
 try{
  for(const width of [390,1366])for(const [lang,l] of Object.entries(locales)){
   const page=await browser.newPage({viewport:{width,height:768}});
   const directory=origin+'/zion-app-network/directory-'+l.catalog+'.html';
   const windowEstimator=origin+'/dispatch-window-optimizer/'+l.file;
   const coverage=origin+'/zion-app-network/cases-'+l.catalog+'.html';
   const interactiveRoi=origin+'/roi-calculator/'+(l.catalog==='en'?'':l.catalog+'/');
   const discovery=origin+'/'+l.catalog+'/discovery/';
   const url=root+l.file;
   const seen=[];
   await page.route('**/*',route=>{
    const r=route.request(),u=r.url();seen.push([r.method(),u]);
    if(r.method()!=='GET')return route.abort();
    if(files[u])return route.fulfill({contentType:'text/html; charset=utf-8',body:files[u]});
    if(u===windowEstimator)return route.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+windowEstimator+'"></head><main><h2 id="window-estimate" tabindex="-1">Theoretical service capacity fixture</h2><input id="j" value="60"><input id="t" value="8"><input id="w" value="4"><div id="out" role="status"></div></main></html>'});
    if(u===interactiveRoi)return route.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+interactiveRoi+'"></head><body><h1>ROI scenario fixture</h1></body></html>'});
    if(u===discovery)return route.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><section id="dq" tabindex="-1"><h1>Discovery fixture</h1></section></main></html>'});
    if(u===directory)return route.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><h1>Directory fixture</h1></html>'});
    if(u===coverage)return route.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><section id="crew" tabindex="-1"><h1>Coverage case fixture</h1></section></main></html>'});
    return route.abort();
   });
   assert.equal((await page.goto(url+'#staffing-example')).status(),200);
   await page.waitForFunction(()=>document.activeElement?.id==='staffing-example');
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('nav [aria-current=page]').getAttribute('hreflang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),url);
   assert.equal(await page.locator('input,select,textarea,form,script[src],iframe').count(),0);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
   assert.deepEqual(await page.locator('#out thead th').allTextContents(),l.heads);
   assert.equal(await page.locator('#out caption').innerText(),l.caption);
   assert.deepEqual(await page.locator('#out tbody th[scope=row]').allTextContents(),l.rows.map(x=>x[0]));
   const numbers=()=>page.locator('#out td[data-fte]').evaluateAll(x=>x.map(v=>v.getAttribute('data-fte')));
   assert.deepEqual(await numbers(),['3.0','2.0','1.0','0.5','6.5']);
   assert.equal(await page.locator('#out td[data-fte="6.5"] + td').innerText(),l.rows[4][1]);
   const before=await page.locator('#out').innerHTML(),requests=seen.length;
   await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('id'),'refresh-example');
   await page.keyboard.press('Enter');
   assert.equal(await page.locator('#sample-status').innerText(),l.status);
   await page.keyboard.press('Space');
   assert.equal(await page.locator(':focus').getAttribute('id'),'refresh-example');
   assert.equal(await page.locator('#out').innerHTML(),before);
   assert.equal(seen.length,requests);
   assert.equal(await page.locator('#discovery-link').getAttribute('href'),discovery+'#dq');
   assert.equal(await page.locator('#discovery-link').getAttribute('hreflang'),lang);
   assert.equal(await page.locator('#discovery-link').getAttribute('lang'),lang);
   assert.equal(await page.locator('#discovery-link').innerText(),l.discovery);
   assert.equal(await page.locator('#roi-review').getAttribute('href'),origin+'/ai-roi-calculator/');
   assert.equal(await page.locator('#roi-review').getAttribute('hreflang'),'pt-BR');
   assert.equal(await page.locator('#roi-review').innerText(),l.roi+l.portugueseFallback);
   const interactive=page.locator('#interactive-roi');
   assert.equal(await interactive.getAttribute('href'),interactiveRoi);
   assert.equal(await interactive.getAttribute('aria-describedby'),'interactive-roi-note');
   assert.equal(await interactive.getAttribute('lang'),lang);
   assert.equal(await interactive.getAttribute('hreflang'),lang);
   assert.equal(await interactive.innerText(),l.interactiveRoi);
   assert.equal(await page.locator('#interactive-roi-note').innerText(),l.interactiveRoiNote);
   assert.ok((await page.locator('#interactive-roi-note').innerText()).endsWith(' '+currencyNote[lang]));
   assert.equal(await page.locator('#interactive-roi').evaluate(a=>new URL(a.href).search+new URL(a.href).hash),'');
   assert.equal(await page.locator('section[aria-labelledby="related"] a[href="'+origin+'/apps/"]').innerText(),l.showcase+l.untranslated);
   const coverageLink=page.locator('#coverage-case');
   assert.equal(await coverageLink.getAttribute('href'),coverage+'#crew');
   assert.equal(await coverageLink.getAttribute('hreflang'),lang);
   assert.equal(await coverageLink.innerText(),l.coverageCase);
   assert.equal(await page.locator('#coverage-note').innerText(),l.coverageNote+' '+l.coverageCase);
   await page.keyboard.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'coverage-case');
   await page.waitForFunction(()=>{
    const a=document.querySelector('#coverage-case:focus'), rect=a?.getBoundingClientRect();
    return rect&&rect.top>=0&&rect.bottom<=window.innerHeight;
   });
   await Promise.all([page.waitForURL(coverage+'#crew'),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.waitForFunction(()=>document.activeElement?.id==='crew');
   await page.goBack();await page.waitForURL(url+'#staffing-example');
   assert.deepEqual(await numbers(),['3.0','2.0','1.0','0.5','6.5']);
   const windowLink=page.locator('#window-estimator-link');
   assert.equal(await page.locator('#shift-coverage-note').innerText(),l.shiftCoverageNote);
   const shiftText=await page.locator('#shift-coverage-note').innerText();
   const equations=Array.from(shiftText.matchAll(/(\d+) × (\d+) = (\d+)/g),m=>m.slice(1).map(Number));
   assert.equal(equations.length,2);
   const [[fte,hours,nominal],[hoursPerDay,days,required]]=equations;
   assert.equal(fte,Number((await numbers())[0]));
   assert.equal(hours,40);
   assert.equal(hoursPerDay,24);
   assert.equal(days,5);
   assert.equal(nominal,fte*hours);
   assert.equal(required,hoursPerDay*days);
   assert.equal(nominal-required,0);
   assert.equal(await page.locator('#window-estimator-note').innerText(),l.windowNote);
   assert.equal(await windowLink.getAttribute('href'),windowEstimator+'#window-estimate');
   assert.equal(await windowLink.getAttribute('lang'),lang);
   assert.equal(await windowLink.getAttribute('hreflang'),lang);
   assert.equal(await windowLink.getAttribute('aria-describedby'),'window-estimator-note');
   assert.equal(await windowLink.innerText(),l.windowLink);
   assert.equal(await page.locator('a').count(),20);
   await coverageLink.press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'window-estimator-link');
   assert.equal(await windowLink.evaluate(a=>getComputedStyle(a).outlineStyle),'solid');
   await Promise.all([page.waitForURL(windowEstimator+'#window-estimate'),page.keyboard.press('Enter')]);
   await page.waitForFunction(()=>document.activeElement?.id==='window-estimate');
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),windowEstimator);
   assert.deepEqual(await page.locator('input').evaluateAll(els=>els.map(e=>e.value)),['60','8','4']);
   assert.equal(await page.locator('#out').innerText(),'');
   assert.equal(await page.locator('form').count(),0);
   await page.goBack();await page.waitForURL(url+'#staffing-example');
   assert.deepEqual(await numbers(),['3.0','2.0','1.0','0.5','6.5']);
   assert.equal(await page.locator('#out').innerHTML(),before);
   console.log(lang+' '+width+'px: nominal staffing math and native window estimator return');
   await page.locator('#roi-review').press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'interactive-roi');
   await page.waitForFunction(()=>{
    const a=document.querySelector('#interactive-roi:focus'), rect=a?.getBoundingClientRect();
    return rect&&rect.top>=0&&rect.bottom<=window.innerHeight;
   });
   await Promise.all([page.waitForURL(interactiveRoi),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),interactiveRoi);
   await page.goBack();await page.waitForURL(url+'#staffing-example');
   assert.deepEqual(await numbers(),['3.0','2.0','1.0','0.5','6.5']);
   await Promise.all([page.waitForURL(directory),page.locator('#directory-return').press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.goBack();await page.waitForURL(url+'#staffing-example');
   await page.locator('footer a[href="https://github.com/Zion-support/zion-app-network"]').press('Tab');
   assert.equal(await page.locator(':focus').getAttribute('id'),'discovery-link');
   await page.waitForFunction(()=>{
    const a=document.querySelector('#discovery-link:focus'),rect=a?.getBoundingClientRect();
    return rect&&rect.top>=0&&rect.bottom<=window.innerHeight;
   });
   await Promise.all([page.waitForURL(discovery+'#dq'),page.keyboard.press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   await page.waitForFunction(()=>document.activeElement?.id==='dq');
   await page.goBack();await page.waitForURL(url+'#staffing-example');
   assert.deepEqual(await numbers(),['3.0','2.0','1.0','0.5','6.5']);
   for(const [k,x] of Object.entries(locales)){
    assert.equal(await page.locator('nav a[hreflang="'+k+'"]').evaluate(a=>a.href),root+x.file);
    assert.equal(await page.locator('link[rel=alternate][hreflang="'+k+'"]').getAttribute('href'),root+x.file);
   }
   const [next,n]=Object.entries(locales).find(([k])=>k!==lang);
   await Promise.all([page.waitForURL(root+n.file),page.locator('nav a[hreflang="'+next+'"]').press('Enter')]);
   assert.equal(await page.locator('html').getAttribute('lang'),next);
   assert(seen.every(([m,u])=>m==='GET'&&(files[u]||u===directory||u===coverage||u===interactiveRoi||u===discovery||u===windowEstimator)));
   await page.close();
   console.log(lang+' '+width+'px: same 5 rows, keyboard refresh/coverage, native locale/directory/ROI scenario/Discovery, no outside requests');
  }
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
