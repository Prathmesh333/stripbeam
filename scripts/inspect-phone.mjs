import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.connectOverCDP('http://127.0.0.1:9223');
try {
  const page=browser.contexts().flatMap(c=>c.pages()).find(p=>p.url().includes('appassets.androidplatform.net'));
  if(!page)throw Error('StripBeam WebView not found');
  const evidence=await page.evaluate(()=>({url:location.href,capabilities:JSON.parse(window.PlainIR.capabilities()),status:document.getElementById('availability').textContent,result:document.getElementById('feedback').textContent,profile:document.getElementById('profile').value,buttonCount:document.querySelectorAll('button[data-command]').length,viewport:{width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth}}));
  await writeFile('artifacts/phone-evidence.json',JSON.stringify(evidence,null,2));
  await page.screenshot({path:'artifacts/phone-webview.png'});
  console.log(JSON.stringify(evidence,null,2));
} finally {await browser.close();}
