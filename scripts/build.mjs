import {readFileSync, writeFileSync} from 'node:fs';

const locales=JSON.parse(readFileSync(new URL('./locales.json', import.meta.url),'utf8'));
const site='https://ziontechgroup.com';
const showcase=site+'/apps/';
const roiTool=site+'/ai-roi-calculator/';
const root=site+'/it-staffing-calculator/';
const network='https://github.com/Zion-support/zion-app-network';
const repo='https://github.com/Zion-support/it-staffing-calculator';
const counts=['3.0','2.0','1.0','0.5','6.5']; // Original fixed data, not a staffing model.
const e=value=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const href=(url,label,attr='')=>'<a href="'+url+'"'+attr+'>'+e(label)+'</a>';
const css='body{font-family:system-ui,sans-serif;margin:0;background:#f8fafc;color:#0f172a;line-height:1.55;overflow-wrap:anywhere}header,main,footer{box-sizing:border-box}header{background:#14306b;color:#fff;padding:clamp(1rem,4vw,2rem)}header a{color:#bfdbfe}header h1{margin:0}.frame{max-width:880px;margin:auto}nav{display:flex;flex-wrap:wrap;gap:.35rem 1rem;margin:.6rem 0}nav [aria-current]{font-weight:700}main{max-width:880px;margin:0 auto;padding:1rem}.card{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:clamp(.7rem,3vw,1.1rem);margin-bottom:1rem}a{color:#174985}#coverage-case{scroll-margin-block:.5rem}a:focus-visible,button:focus-visible, h2[tabindex]:focus-visible{outline:3px solid #4d73cd;outline-offset:3px}header a:focus-visible{outline-color:#fff}button{background:#b4efc6;border:1px solid #186331;color:#052e16;padding:.6rem .9rem;border-radius:8px;font-weight:700;cursor:pointer;margin:.4rem 0}table{width:100%;border-collapse:collapse;margin-top:.6rem;table-layout:fixed}caption{text-align:left;font-weight:700;margin-block:.5rem}td,th{padding:.35rem;border-bottom:1px solid #d8e0ee;text-align:left;vertical-align:top}thead th{background:#edf1f8}thead th:nth-child(2){width:23%}tbody th{font-weight:600}footer{max-width:880px;margin:auto;padding:0 1rem 1rem;color:#475569}';

for(const [lang,l] of Object.entries(locales)){
 const home=lang==='en'?site:site+'/'+l.catalog+'/';
 const discovery=site+'/'+l.catalog+'/discovery/#dq';
 const directory=site+'/zion-app-network/directory-'+l.catalog+'.html';
 const windowEstimator=site+'/dispatch-window-optimizer/'+l.file+'#window-estimate';
 const coverage=site+'/zion-app-network/cases-'+l.catalog+'.html#crew';
 const languages=Object.entries(locales).map(([code,x])=>
   href('./'+x.file,x.name,' lang="'+code+'" hreflang="'+code+'"'+(code===lang?' aria-current="page"':'')));
 const seo=Object.entries(locales).map(([code,x])=>'<link rel="alternate" hreflang="'+code+'" href="'+root+x.file+'">');
 const health=site+'/managed-it-health-check/'+(l.catalog==='pt'?'':l.catalog+'/');
 const asset=site+'/it-asset-lifecycle-tracker/'+(l.catalog==='en'?'':l.catalog+'/');
 const interactiveRoi=site+'/roi-calculator/'+(l.catalog==='en'?'':l.catalog+'/');
 const table='<table><caption>'+e(l.caption)+'</caption><thead><tr>'+l.heads.map(h=>'<th scope="col">'+e(h)+'</th>').join('')+
   '</tr></thead><tbody>'+l.rows.map(([role,note],i)=>'<tr><th scope="row">'+e(role)+'</th><td data-fte="'+counts[i]+'">'+counts[i].replace('.',l.decimal)+'</td><td>'+e(note)+'</td></tr>').join('')+'</tbody></table>';
 const safe=x=>JSON.stringify(x).replace(/</g,'\\u003c');
 const runtime=[
  'const table='+safe(table)+';',
  'const message='+safe(l.status)+';',
  "function run(showStatus=true){document.getElementById('out').innerHTML=table;if(showStatus)document.getElementById('sample-status').textContent=message;}",
  'run(false);'
 ].join('\n');
 const englishSuffix=l.untranslated;
 const legacyAttrs=lang==='en'?'':' hreflang="en"';
 const html=[
   '<!DOCTYPE html>','<html lang="'+lang+'">','<head>','<meta charset="utf-8">',
   '<meta name="viewport" content="width=device-width,initial-scale=1">',
   '<title>'+e(l.title)+' | Zion Tech Group</title>','<meta name="description" content="'+e(l.lead)+'">',
   '<link rel="canonical" href="'+root+l.file+'">',...seo,'<link rel="alternate" hreflang="x-default" href="'+root+'">','<style>'+css+'</style>','</head>','<body>',
   '<header><div class="frame"><h1>'+e(l.title)+'</h1><p>'+e(l.lead)+'</p><nav aria-label="'+e(l.nav)+'">'+languages.join('')+'</nav><p>'+href(home,l.site)+' · '+href(directory,l.directory,' id="directory-return" hreflang="'+lang+'"')+' · '+href(network,l.hub)+' · '+href(repo,l.source)+'</p></div></header>',
   '<main><section class="card" aria-labelledby="staffing-example"><h2 id="staffing-example" tabindex="-1">'+e(l.heading)+'</h2><p>'+e(l.sample)+'</p><p>'+e(l.limits)+'</p>',
   '<button type="button" id="refresh-example" onclick="run()">'+e(l.action)+'</button><div id="out"></div><p id="sample-status" role="status" aria-live="polite"></p>',
   '<p id="coverage-note">'+e(l.coverageNote)+' '+href(coverage,l.coverageCase,' id="coverage-case" hreflang="'+lang+'"')+'</p><p id="shift-coverage-note">'+e(l.shiftCoverageNote)+'</p><p>'+href(windowEstimator,l.windowLink,' id="window-estimator-link" lang="'+lang+'" hreflang="'+lang+'" aria-describedby="window-estimator-note"')+'</p><p id="window-estimator-note">'+e(l.windowNote)+'</p></section>',
   '<section class="card" aria-labelledby="related"><h2 id="related">'+e(l.related)+'</h2><ul><li>'+href(health,l.health,' hreflang="'+lang+'"')+'</li><li>'+href(asset,l.asset,' hreflang="'+lang+'"')+'</li><li>'+href(roiTool,l.roi+l.portugueseFallback,' id="roi-review" hreflang="pt-BR"')+'</li><li>'+href(interactiveRoi,l.interactiveRoi,' id="interactive-roi" aria-describedby="interactive-roi-note" lang="'+lang+'" hreflang="'+lang+'"')+'<p id="interactive-roi-note">'+e(l.interactiveRoiNote)+'</p></li><li>'+href(showcase,l.showcase+englishSuffix,legacyAttrs)+'</li></ul></section>',
   '</main><footer><p>'+e(l.footer)+' · '+href(showcase,l.showcase+englishSuffix,legacyAttrs)+' · '+href(home,l.site)+' · '+href(network,l.hub)+'</p><p>'+href(discovery,l.discovery,' id="discovery-link" lang="'+lang+'" hreflang="'+lang+'"')+'</p></footer>',
   '<script>'+runtime+'</script>','</body>','</html>',''
 ].join('\n');
 const output=new URL('../'+(l.file||'index.html'),import.meta.url);
 if(process.argv.includes('--check')){
  if(readFileSync(output,'utf8')!==html)throw new Error('Regenerate '+output.pathname);
 }else writeFileSync(output,html);
}
