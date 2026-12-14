const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs'),assert=require('assert')
const link=process.env.PUBLIC_TEST||pathToFileURL(path.resolve('../index.html')).href
;(async()=>{
let b=await chromium.launch({channel:'msedge',headless:true})
let errors=[]
try{
 let p=await b.newPage({viewport:{width:1370,height:850}})
 p.on('pageerror',e=>{errors.push(e.message);console.log('error',e.message.slice(0,170))})
 p.on('response',r=>{if(r.status()>=400)console.log('http',r.status(),r.url().slice(0,180))})
 p.setDefaultTimeout(7500)
 async function shot(n){await p.mouse.move(0,0);await p.waitForTimeout(140);await p.screenshot({path:n+'.png',fullPage:true})}
 let imgs=[]
 async function get(i){
  if(process.argv.includes('bake'))imgs[i]=await p.evaluate(()=>{let a=document.createElement('canvas'),v=document.querySelector('#cv');a.width=v.width;a.height=v.height;let c=a.getContext('2d');c.fillStyle='#f6f8f4';c.fillRect(0,0,a.width,a.height);c.drawImage(v,0,0);return a.toDataURL('image/webp',.88)})
 }
 const click=s=>p.click(s)
 await p.goto(link);await p.waitForTimeout(560);await shot('start');await p.waitForSelector('#rail h1')
 await get(0)
 for(let i=1;i<=3;i++){await click('[data-view="'+i+'"]');await get(i)}
 await click('[data-view="0"]')
 for(let j=1;j<=5;j++){
  await click('#float [data-step="'+j+'"]');await get(j+3)
  if(j===4)await shot('step')
  let rows=p.locator('.row')
  for(let i=0;i<await rows.count();i++){await rows.nth(i).click();assert.equal(await p.locator('.row.pick').count(),1)}
 }
 console.log('5 steps, all wires ok')
 await click('[data-nav="1"]');await p.waitForSelector('[data-det]');await shot('cut');await get(10)
 for(let i=1;i<=3;i++){await click('[data-view="'+i+'"]');await get(i+10)}
 if(imgs.length)fs.writeFileSync('shots.json',JSON.stringify(imgs))
 await click('[data-view="0"]')
 if(await p.locator('#shut').count()){
 await click('#shut');await p.waitForFunction(()=>document.querySelector('#spread').value==='0')
 await click('#peel');await p.waitForFunction(()=>document.querySelector('#spread').value==='100')}
 await click('[data-nav="2"]');await p.waitForSelector('tbody tr');assert.equal(await p.locator('tbody tr').count(),37)
 await click('[data-nav="3"]');await click('#fake');await p.waitForSelector('#signal');assert((await p.innerText('#signal')).includes('Beyaz piyon'));await shot('demo')
 for(let j=0;j<12;j++){await p.selectOption('#which',''+j);await click('#fake');assert((await p.innerText('#stat')).includes('1 doğru'))}
 await click('#more');await p.waitForTimeout(250)
 await p.setViewportSize({width:390,height:844})
 for(let i=0;i<=3;i++){await click('[data-nav="'+i+'"]');await p.waitForTimeout(160);if(!i)await shot('sm');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile '+i)}
 console.log('parts 12 codes mobile ok')
 await p.close()
 let q=await b.newPage({viewport:{width:1300,height:800}})
 await q.addInitScript(()=>{const a=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(n,...v){if(n==='webgl2')return null;return a.call(this,n,...v)}})
 await q.goto(link);await q.waitForTimeout(250);console.log('fallback',await q.evaluate(()=>document.querySelector('#fallback').naturalWidth))
 assert(!errors.length)
}finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,230),e.stack.split('\n').filter(l=>l.includes('verify.cjs')).join('').slice(0,250));process.exit(1)})
