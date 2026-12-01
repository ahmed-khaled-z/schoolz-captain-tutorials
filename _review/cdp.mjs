// Dev-only CDP driver (not published): node _review/cdp.mjs <test|shots>
import {spawn} from 'node:child_process';
import {writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
const CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ud=mkdtempSync(tmpdir()+'/cdp-');
const proc=spawn(CH,['--headless=new','--remote-debugging-port=9333','--user-data-dir='+ud,'--autoplay-policy=no-user-gesture-required','--hide-scrollbars','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let tabs;for(let i=0;i<50;i++){try{tabs=await (await fetch('http://localhost:9333/json')).json();if(tabs.length)break}catch{}await sleep(200)}
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
let id=0;const pend={};
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}};
const send=(method,params={})=>new Promise(r=>{pend[++id]=r;ws.send(JSON.stringify({id,method,params}))});
const ev=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});return r.result.result?.value??r.result.exceptionDetails?.exception?.description};
const mobile=async()=>send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
const shot=async(f)=>{const r=await send('Page.captureScreenshot',{format:'jpeg',quality:80});writeFileSync(f,Buffer.from(r.result.data,'base64'))};
const go=async u=>{await send('Page.navigate',{url:u});await sleep(1800)};
const mode=process.argv[2];
await send('Page.enable');await send('Runtime.enable');
if(mode==='shots'){
  await mobile();
  await go('http://localhost:8765/');await shot('_review/mobile-390x844.jpg');
  await go('http://localhost:8765/#ep-07');await sleep(1200);await shot('_review/mobile-ep07-deeplink.jpg');
  await go('http://localhost:8765/');await ev(`document.querySelector('.all summary').click()`);await sleep(300);await ev(`document.querySelector('.all').scrollIntoView({block:'start'})`);await sleep(400);await shot('_review/mobile-list-open.jpg');
  await go('http://localhost:8765/#ep-07');await sleep(1000);
  await ev(`document.querySelector('#ep-07 video').scrollIntoView({block:'center'})`);await sleep(600);await shot('_review/mobile-video-390x844.jpg');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await go('http://localhost:8765/');await shot('_review/desktop-1440x900.jpg');
  await go('http://localhost:8765/#ep-08');await sleep(1200);await shot('_review/desktop-ep08-1440x900.jpg');
}else{
  await mobile();await go('http://localhost:8765/');
  console.log(await ev(`(async()=>{
const out=[],log=(k,v)=>out.push(k+': '+v),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const d=document,w=window;
const v1=d.querySelector('#ep-01 video'),v2=d.querySelector('#ep-02 video');
log('preload attrs',[...d.querySelectorAll('video')].every(v=>v.preload==='none'&&v.hasAttribute('playsinline')&&v.controls));
log('network requests for mp4 before play',performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.mp4')).length);
try{await v1.play();log('v1 play ok',!v1.paused)}catch(e){log('v1 play err',e.message)}
try{await v2.play();log('v2 play ok',!v2.paused)}catch(e){log('v2 play err',e.message)}
await sleep(600);
log('v1 paused after v2 plays',v1.paused);
log('video intrinsic size',v1.videoWidth+'x'+v1.videoHeight+' duration '+v1.duration.toFixed(1));
v2.pause();
v1.dispatchEvent(new Event('ended'));
log('next panel',d.querySelector('#ep-01 .next').textContent);
d.querySelector('#ep-01 .btn-next').click();await sleep(1200);
log('after next',w.location.hash+' active='+d.activeElement.id+' v2 playing='+!v2.paused);
w.location.hash='#ep-07';await sleep(1500);
log('deeplink active',d.activeElement.id+' aria-current='+d.querySelector('[aria-current]').dataset.ep+' is-current='+d.querySelector('.is-current').id);
d.querySelector('#ep-07 [data-share]').click();await sleep(500);
log('toast',d.getElementById('toast').textContent+' | share api '+!!w.navigator.share);
log('scrollWidth',d.documentElement.scrollWidth+' vs '+w.innerWidth);
d.querySelector('#ep-14 video').dispatchEvent(new Event('ended'));
log('last ep panel',d.querySelector('#ep-14 .next').textContent);
return out.join('\\n')})()`));
}
proc.kill();process.exit(0);
